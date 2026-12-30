import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "node:fs";
import { discoverSections } from "../src/lib/results-scraper";

function loadEnv() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL && existsSync(".env")) {
    const lines = readFileSync(".env", "utf-8").split("\n");
    for (const line of lines) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
    }
  }
}

loadEnv();

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SECRET_KEY;

if (!URL || !KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env");
  process.exit(1);
}

const supabase = createClient(URL, KEY);

async function main() {
  const { count, error } = await supabase.from("results").select("*", { count: "exact", head: true });
  if (error) {
    console.error(`Supabase admin read failed: ${error.message}`);
    process.exit(1);
  }
  console.log(`Supabase OK · ${count ?? 0} rows in results`);

  const rows: { roll_no: string; fetched_at: string }[] = [];
  let from = 0;
  for (;;) {
    const { data, error: readError } = await supabase
      .from("results")
      .select("roll_no, fetched_at")
      .order("roll_no", { ascending: true })
      .range(from, from + 999);
    if (readError || !data) break;
    rows.push(...data);
    if (data.length < 1000) break;
    from += 1000;
  }

  const byYear: Record<string, number> = {};
  for (const row of rows) {
    const year = row.roll_no.slice(0, 2);
    byYear[year] = (byYear[year] ?? 0) + 1;
  }
  const yearLabel = Object.entries(byYear)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, total]) => `20${year}: ${total}`)
    .join(" · ");
  console.log(`By batch · ${yearLabel || "empty"}`);

  const latest = rows.reduce<{ roll_no: string; fetched_at: string } | null>(
    (best, row) => (!best || row.fetched_at > best.fetched_at ? row : best),
    null
  );
  console.log(`Last fetched · ${latest ? `${latest.roll_no} at ${latest.fetched_at}` : "never"}`);

  const sections = await discoverSections();
  const portalYears = [
    ...new Set(
      sections
        .filter((s) => s.program === "btech" || s.program === "dual")
        .map((s) => s.prefix.slice(0, 2))
    ),
  ].sort();

  console.log(
    `Portal B.Tech/Dual batches · ${portalYears.length ? portalYears.map((y) => `20${y}`).join(", ") : "none"}`
  );

  for (const year of ["26", "25", "24", "23", "22"]) {
    const scheme = sections.some((s) => s.program === "btech" && s.prefix.slice(0, 2) === year);
    const dualSection = sections.some((s) => s.program === "dual" && s.prefix.slice(0, 2) === year);
    const dualLive = Number(year) <= 22 ? dualSection : scheme;
    console.log(
      `   20${year} · B.Tech ${scheme ? "live" : "missing"} · Dual ${dualLive ? "live" : "missing"}`
    );
  }

  const now = new Date();
  const academicYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  const btechYears = [0, 1, 2, 3].map((offset) =>
    `20${String((academicYear - offset) % 100).padStart(2, "0")}`
  );
  const dualYears = [0, 1, 2, 3, 4].map((offset) =>
    `20${String((academicYear - offset) % 100).padStart(2, "0")}`
  );
  console.log(`Next update target · B.Tech ${btechYears.join(", ")} · Dual ${dualYears.join(", ")}`);

  const currentPrefix = btechYears[0].slice(2);
  const currentLive = sections.some(
    (s) => s.program === "btech" && s.prefix.slice(0, 2) === currentPrefix
  );
  if (!currentLive) {
    console.log(
      `Note · scheme${currentPrefix} is not live yet; wait for the portal to publish it before the full update.`
    );
  }
}

main().catch((err) => {
  console.error("Check failed:", err);
  process.exit(1);
});
