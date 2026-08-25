/**
 * Bulk results scraper — enumerates every NITH roll number (2020–2025)
 * across all branch codes and stores results in Supabase.
 *
 * Usage:
 *   npm run scrape:all            # discover sections, scrape everything, resume-aware
 *   MAX_ROLL=80 npm run scrape:all  # only enumerate 001..080 per branch
 *   DELAY_MS=300 npm run scrape:all # politeness delay between requests
 *   ONLY_YEARS=25,24,23,22 npm run scrape:all  # restrict to specific year prefixes
 *   FORCE=1 npm run scrape:all    # re-scrape rolls already in the DB (upsert updates them)
 *   ONLY_MISSES=scripts/scrape-misses.log npm run scrape:all  # retry only listed rolls
 *   MISSES_FILE=path npm run scrape:all       # where unfetchable rolls are recorded
 *
 * Unfetchable rolls are written to MISSES_FILE (default scripts/scrape-misses.log):
 *   NF <roll>  — portal has no result for this roll
 *   ERR <roll> — request/parse/upsert failed
 * Rerun with ONLY_MISSES=<file> to retry exactly those rolls; found ones drop
 * off the file, so it always reflects what is still unresolved.
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import {
  BRANCH_CODES,
  YEARS,
  discoverSections,
  detectSectionForRoll,
  scrapeRoll,
  type Section,
} from "../src/lib/results-scraper";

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
  console.error("❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env");
  process.exit(1);
}

const MAX_ROLL_CEIL = parseInt(process.env.MAX_ROLL || "250", 10);
const DELAY_MS = parseInt(process.env.DELAY_MS || "200", 10);
const STOP_AFTER = parseInt(process.env.STOP_AFTER || "15", 10);
const ONLY_YEARS = process.env.ONLY_YEARS
  ? process.env.ONLY_YEARS.split(",").map((y) => y.trim())
  : null;
const FORCE = process.env.FORCE === "1";
const MISSES_FILE = process.env.MISSES_FILE || "scripts/scrape-misses.log";
const ONLY_MISSES_FILE = process.env.ONLY_MISSES;

const supabase = createClient(URL, KEY);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let processed = 0;
let saved = 0;
let notFound = 0;
let errors = 0;
const missingRolls: string[] = [];
const failedRolls: string[] = [];

type Outcome = "found" | "missing" | "error";

async function fetchAndStore(section: Section, roll: string): Promise<Outcome> {
  try {
    const parsed = await scrapeRoll(section, roll);
    processed++;
    if (parsed.rollNo) {
      const { error } = await supabase.from("results").upsert(
        {
          roll_no: parsed.rollNo.toLowerCase(),
          student_name: parsed.studentName || null,
          details: parsed.details,
          fetched_at: new Date().toISOString(),
        },
        { onConflict: "roll_no" }
      );
      if (error) {
        errors++;
        failedRolls.push(roll);
        return "error";
      }
      saved++;
      return "found";
    }
    notFound++;
    missingRolls.push(roll);
    return "missing";
  } catch {
    errors++;
    failedRolls.push(roll);
    return "error";
  }
}

function persistMisses(mode: string) {
  const lines = [
    `=== run ${new Date().toISOString()} mode=${mode} years=${(ONLY_YEARS ?? YEARS).join(",")} force=${FORCE} ===`,
    ...missingRolls.map((r) => `NF ${r}`),
    ...failedRolls.map((r) => `ERR ${r}`),
  ];
  writeFileSync(MISSES_FILE, lines.join("\n") + "\n");
}

function loadMisses(path: string): string[] {
  if (!existsSync(path)) {
    console.error(`Misses file not found: ${path}`);
    process.exit(1);
  }
  const rolls = new Set<string>();
  for (const line of readFileSync(path, "utf-8").split("\n")) {
    const token = line.trim().split(/\s+/).pop() ?? "";
    if (/^\d{2}[A-Z]{2,3}\d{1,4}$/i.test(token)) rolls.add(token.toUpperCase());
  }
  return [...rolls];
}

async function getScrapedSet(): Promise<Set<string>> {
  const set = new Set<string>();
  let from = 0;
  for (;;) {
    const { data, error } = await supabase
      .from("results")
      .select("roll_no")
      .range(from, from + 999);
    if (error || !data) break;
    data.forEach((r) => set.add(r.roll_no));
    if (data.length < 1000) break;
    from += 1000;
  }
  return set;
}

async function retryMisses() {
  console.log(`Retry mode: loading rolls from ${ONLY_MISSES_FILE}`);
  const rolls = loadMisses(ONLY_MISSES_FILE!);
  console.log(`   ${rolls.length} rolls to re-check\n`);

  for (let i = 0; i < rolls.length; i++) {
    const roll = rolls[i];
    const section = detectSectionForRoll(roll);
    if (!section) continue;

    let outcome = await fetchAndStore(section, roll);
    // Older dual-degree years live under dualdegree{YY}; newer ones sit in scheme{YY}.
    if (outcome !== "found" && roll.slice(2).startsWith("D")) {
      const yy = roll.slice(0, 2);
      const alt: Section = {
        prefix: yy,
        program: "dual",
        url: `http://results.nith.ac.in/dualdegree${yy}/studentresult`,
      };
      outcome = await fetchAndStore(alt, roll);
    }

    if ((i + 1) % 25 === 0) {
      console.log(
        `   retried: ${i + 1}/${rolls.length} · saved: ${saved} · still missing: ${notFound} · errors: ${errors}`
      );
      persistMisses("retry");
    }
    await sleep(DELAY_MS);
  }

  persistMisses("retry-final");
  console.log(`\nDone. saved: ${saved} · still missing: ${notFound} · errors: ${errors}`);
  console.log(`Unresolved rolls remain listed in ${MISSES_FILE}`);
}

async function main() {
  if (ONLY_MISSES_FILE) {
    await retryMisses();
    return;
  }

  console.log(`Targets: ${BRANCH_CODES.join(", ")} · years ${(ONLY_YEARS ?? YEARS).join(", ")} · rolls 001-${MAX_ROLL_CEIL} with early stop (${STOP_AFTER} consecutive misses)`);
  console.log("Discovering sections from results.nith.ac.in...\n");

  const sections = await discoverSections();
  const years = ONLY_YEARS ?? YEARS;
  const target = sections.filter((s) => {
    if (s.program !== "btech" && s.program !== "dual") return false;
    return years.includes(s.prefix.slice(0, 2));
  });

  if (target.length === 0) {
    console.error("No matching sections discovered. Portal may be down.");
    process.exit(1);
  }

  for (const s of target) {
    console.log(`   ${s.program === "dual" ? "Dual Degree" : "B.Tech"} ${s.prefix}* → ${s.url}`);
  }

  let done = new Set<string>();
  if (FORCE) {
    console.log("\nFORCE mode: re-scraping every roll; existing rows are updated via upsert.\n");
  } else {
    console.log("\nLoading already-scraped rolls (resume support)...");
    done = await getScrapedSet();
    console.log(`   ${done.size} already in DB\n`);
  }

  let last = Date.now();

  for (const section of target) {
    // If it's a dual section, only try D codes. If it's btech (scheme), try BOTH B and D codes!
    const codes = section.program === "dual" 
      ? BRANCH_CODES.filter((c) => c.startsWith("D")) 
      : BRANCH_CODES; // B.Tech section must check B codes AND D codes (since newer batches dumped dual into scheme)
      
    for (const code of codes) {
      let misses = 0;
      // Dual Degree courses have a max strength of ~40, B.Tech has ~150
      const localMaxRoll = code.startsWith("D") ? 40 : MAX_ROLL_CEIL;
      for (let n = 1; n <= localMaxRoll; n++) {
        const roll = `${section.prefix}${code}${String(n).padStart(3, "0")}`;
        if (!FORCE && done.has(roll.toLowerCase())) {
          misses = 0;
          continue;
        }

        const outcome = await fetchAndStore(section, roll);
        misses = outcome === "found" ? 0 : misses + 1;

        if (misses >= STOP_AFTER) {
          console.log(`   ${section.prefix}${code}: stopped at roll ${roll} (${STOP_AFTER} consecutive misses)`);
          break;
        }

        if (Date.now() - last > 30000) {
          console.log(
            `   checked: ${processed} · saved: ${saved} · not found: ${notFound} · errors: ${errors} · now on ${roll}`
          );
          persistMisses("enumerate");
          last = Date.now();
        }

        await sleep(DELAY_MS);
      }
    }
  }

  persistMisses("enumerate-final");
  console.log(`\nDone. saved: ${saved} · not found: ${notFound} · errors: ${errors}`);
  if (FORCE) {
    console.log(`FORCE run complete — existing rows were refreshed via upsert.`);
  } else {
    console.log("Re-run any time — already-scraped rolls are skipped.");
  }
  console.log(`Unfetchable rolls saved to ${MISSES_FILE} (retry with ONLY_MISSES=${MISSES_FILE})`);
}

main().catch((err) => {
  persistMisses("crashed");
  console.error("Fatal:", err);
  process.exit(1);
});
