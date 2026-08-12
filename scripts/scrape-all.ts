/**
 * Bulk results scraper — enumerates every NITH roll number (2020–2025)
 * across all branch codes and stores results in Supabase.
 *
 * Usage:
 *   npm run scrape:all            # discover sections, scrape everything, resume-aware
 *   MAX_ROLL=80 npm run scrape:all  # only enumerate 001..080 per branch
 *   DELAY_MS=300 npm run scrape:all # politeness delay between requests
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "node:fs";
import {
  BRANCH_CODES,
  YEARS,
  discoverSections,
  scrapeRoll,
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

const supabase = createClient(URL, KEY);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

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

async function main() {
  console.log(`Targets: ${BRANCH_CODES.join(", ")} · years ${YEARS.join(", ")} · rolls 001-${MAX_ROLL_CEIL} with early stop (${STOP_AFTER} consecutive misses)`);
  console.log("Discovering sections from results.nith.ac.in...\n");

  const sections = await discoverSections();
  const target = sections.filter((s) => {
    if (s.program !== "btech" && s.program !== "dual") return false;
    return YEARS.includes(s.prefix.slice(0, 2));
  });

  if (target.length === 0) {
    console.error("No matching sections discovered. Portal may be down.");
    process.exit(1);
  }

  for (const s of target) {
    console.log(`   ${s.program === "dual" ? "Dual Degree" : "B.Tech"} ${s.prefix}* → ${s.url}`);
  }

  console.log("\nLoading already-scraped rolls (resume support)...");
  const done = await getScrapedSet();
  console.log(`   ${done.size} already in DB\n`);

  let saved = 0;
  let notFound = 0;
  let errors = 0;
  let last = Date.now();
  let processed = 0;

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
        if (done.has(roll.toLowerCase())) {
          misses = 0;
          continue;
        }

        try {
          const parsed = await scrapeRoll(section, roll);
          processed++;
          if (parsed.rollNo) {
            misses = 0;
            const { error } = await supabase.from("results").upsert(
              {
                roll_no: parsed.rollNo.toLowerCase(),
                student_name: parsed.studentName || null,
                details: parsed.details,
                fetched_at: new Date().toISOString(),
              },
              { onConflict: "roll_no" }
            );
            if (error) errors++;
            else saved++;
          } else {
            misses++;
            notFound++;
          }
        } catch {
          errors++;
          misses++;
        }

        if (misses >= STOP_AFTER) {
          console.log(`   ${section.prefix}${code}: stopped at roll ${roll} (${STOP_AFTER} consecutive misses)`);
          break;
        }

        if (Date.now() - last > 30000) {
          console.log(
            `   checked: ${processed} · saved: ${saved} · not found: ${notFound} · errors: ${errors} · now on ${roll}`
          );
          last = Date.now();
        }

        await sleep(DELAY_MS);
      }
    }
  }

  console.log(`\nDone. saved: ${saved} · not found: ${notFound} · errors: ${errors}`);
  console.log("Re-run any time — already-scraped rolls are skipped.");
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
