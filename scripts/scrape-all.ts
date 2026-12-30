/**
 * Bulk NITH results scraper.
 *
 * Full crawl:
 *   npm run scrape:all
 *   MAX_ROLL=80 DELAY_MS=300 npm run scrape:all
 *   ONLY_YEARS=26,25 npm run scrape:all
 *   FORCE=1 npm run scrape:all
 *   ONLY_MISSES=scripts/scrape-misses.log npm run scrape:all
 *
 * Semester update (active batches only, fast):
 *   npm run scrape:update
 *   ONLY_YEARS=26 npm run scrape:update
 *   FORCE=1 npm run scrape:update
 *   UPDATE_SINCE=2026-12-13T00:00:00.000Z npm run scrape:update
 *   UPDATE_BTECH_YEARS=26,25,24,23 UPDATE_DUAL_YEARS=26,25,24,23,22 npm run scrape:update
 *   BTECH_GRADUATED_YEARS= FORCE=1 ONLY_YEARS=22 npm run scrape:all
 *
 * Unfetchable rolls are written to MISSES_FILE (default scripts/scrape-misses.log):
 *   NF <roll>  no result on the portal
 *   ERR <roll> request/parse/upsert failed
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

function parseList(value: string | undefined, fallback: string[]): string[] {
  if (value === undefined) return fallback;
  if (!value.trim()) return [];
  return value.split(",").map((v) => v.trim()).filter(Boolean);
}

loadEnv();

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SECRET_KEY;

if (!URL || !KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env");
  process.exit(1);
}

const UPDATE = process.env.UPDATE === "1";
const FORCE = process.env.FORCE === "1";
const MAX_ROLL_CEIL = parseInt(process.env.MAX_ROLL || "250", 10);
const DELAY_MS = parseInt(process.env.DELAY_MS || (UPDATE ? "120" : "200"), 10);
const CONCURRENCY = Math.max(1, parseInt(process.env.CONCURRENCY || (UPDATE ? "4" : "2"), 10));
const STOP_AFTER = parseInt(process.env.STOP_AFTER || "15", 10);
const ONLY_YEARS = process.env.ONLY_YEARS
  ? process.env.ONLY_YEARS.split(",").map((y) => y.trim()).filter(Boolean)
  : null;
const MISSES_FILE = process.env.MISSES_FILE || "scripts/scrape-misses.log";
const ONLY_MISSES_FILE = process.env.ONLY_MISSES;

const now = new Date();
const academicYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
const startOfToday = new Date(now);
startOfToday.setHours(0, 0, 0, 0);
const defaultBtechYears = [0, 1, 2, 3].map((offset) =>
  String((academicYear - offset) % 100).padStart(2, "0")
);
const defaultDualYears = [0, 1, 2, 3, 4].map((offset) =>
  String((academicYear - offset) % 100).padStart(2, "0")
);

const UPDATE_BTECH_YEARS = parseList(process.env.UPDATE_BTECH_YEARS, defaultBtechYears);
const UPDATE_DUAL_YEARS = parseList(process.env.UPDATE_DUAL_YEARS, defaultDualYears);
const BTECH_GRADUATED_YEARS = parseList(process.env.BTECH_GRADUATED_YEARS, ["20", "21", "22"]);
const TARGET_YEARS = ONLY_YEARS ?? (UPDATE
  ? [...new Set([...UPDATE_BTECH_YEARS, ...UPDATE_DUAL_YEARS])]
  : YEARS);
const UPDATE_SINCE = UPDATE && !FORCE
  ? process.env.UPDATE_SINCE || startOfToday.toISOString()
  : null;

const supabase = createClient(URL, KEY);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let processed = 0;
let saved = 0;
let notFound = 0;
let errors = 0;
const missingRolls: string[] = [];
const failedRolls: string[] = [];

type Outcome = "found" | "missing" | "error";

let activeRequests = 0;
const requestWaiters: Array<() => void> = [];

async function acquire() {
  while (activeRequests >= CONCURRENCY) {
    await new Promise<void>((resolve) => requestWaiters.push(resolve));
  }
  activeRequests++;
}

function release() {
  activeRequests--;
  const next = requestWaiters.shift();
  if (next) next();
}

const startedAt = Date.now();
let lastLog = Date.now();

function maybeLog(roll: string) {
  if (Date.now() - lastLog < 15000) return;
  const seconds = Math.max(1, (Date.now() - startedAt) / 1000);
  const rate = (processed / seconds).toFixed(1);
  console.log(
    `   checked: ${processed} · saved: ${saved} · not found: ${notFound} · errors: ${errors} · ${rate} rolls/s · now on ${roll}`
  );
  persistMisses(UPDATE ? "update-progress" : "crawl-progress");
  lastLog = Date.now();
}

async function fetchAndStore(section: Section, roll: string): Promise<Outcome> {
  await acquire();
  let outcome: Outcome = "error";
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
        outcome = "error";
      } else {
        saved++;
        outcome = "found";
      }
    } else {
      notFound++;
      missingRolls.push(roll);
      outcome = "missing";
    }
  } catch {
    errors++;
    failedRolls.push(roll);
    outcome = "error";
  } finally {
    await sleep(DELAY_MS);
    release();
  }
  maybeLog(roll);
  return outcome;
}

function persistMisses(mode: string) {
  const lines = [
    `=== run ${new Date().toISOString()} mode=${mode} years=${TARGET_YEARS.join(",")} force=${FORCE} concurrency=${CONCURRENCY} ===`,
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

async function loadMaxRolls(): Promise<Map<string, number>> {
  const max = new Map<string, number>();
  let from = 0;
  for (;;) {
    const { data, error } = await supabase
      .from("results")
      .select("roll_no")
      .order("roll_no", { ascending: true })
      .range(from, from + 999);
    if (error || !data) break;
    for (const row of data) {
      const match = row.roll_no.match(/^(\d{2}[a-z]{3})(\d+)$/);
      if (!match) continue;
      const key = match[1].toLowerCase();
      const num = parseInt(match[2], 10);
      if (num > (max.get(key) ?? 0)) max.set(key, num);
    }
    if (data.length < 1000) break;
    from += 1000;
  }
  return max;
}

async function loadRollSet(since?: string): Promise<Set<string>> {
  const set = new Set<string>();
  let from = 0;
  for (;;) {
    let query = supabase.from("results").select("roll_no").order("roll_no", { ascending: true });
    if (since) query = query.gte("fetched_at", since);
    const { data, error } = await query.range(from, from + 999);
    if (error || !data) break;
    data.forEach((r) => set.add(r.roll_no.toLowerCase()));
    if (data.length < 1000) break;
    from += 1000;
  }
  return set;
}

function codesForSection(section: Section): string[] {
  const year = section.prefix.slice(0, 2);
  const wantBtech = UPDATE
    ? UPDATE_BTECH_YEARS.includes(year)
    : !BTECH_GRADUATED_YEARS.includes(year);
  const wantDual = UPDATE ? UPDATE_DUAL_YEARS.includes(year) : true;

  if (section.program === "dual") {
    if (Number(year) >= 23) return [];
    return wantDual ? BRANCH_CODES.filter((c) => c.startsWith("D")) : [];
  }

  const codes: string[] = [];
  if (wantBtech) codes.push(...BRANCH_CODES.filter((c) => c.startsWith("B")));
  if (wantDual && Number(year) >= 23) {
    codes.push(...BRANCH_CODES.filter((c) => c.startsWith("D")));
  }
  return codes;
}

async function runCode(
  section: Section,
  code: string,
  done: Set<string>,
  refreshedSince: Set<string> | null,
  claimed: Set<string>,
  maxByCode: Map<string, number>
) {
  const ceiling = code.startsWith("D") ? Math.min(40, MAX_ROLL_CEIL) : MAX_ROLL_CEIL;
  const knownMax = maxByCode.get(`${section.prefix}${code}`.toLowerCase()) ?? 0;
  const buffer = section.prefix.slice(0, 2) === "26" ? 2 : 0;
  const localMax = knownMax > 0 ? Math.min(ceiling, knownMax + buffer) : ceiling;
  let misses = 0;
  let lastRoll = "";

  for (let start = 1; start <= localMax; start += STOP_AFTER) {
    const end = Math.min(start + STOP_AFTER, localMax + 1);
    const rolls: string[] = [];

    for (let n = start; n < end; n++) {
      const roll = `${section.prefix}${code}${String(n).padStart(3, "0")}`;
      const key = roll.toLowerCase();
      if (claimed.has(key)) {
        misses = 0;
        continue;
      }
      claimed.add(key);
      if (refreshedSince?.has(key)) {
        misses = 0;
        continue;
      }
      if (!UPDATE && !FORCE && done.has(key)) {
        misses = 0;
        continue;
      }
      rolls.push(roll);
    }

    if (rolls.length === 0) continue;

    const outcomes = await Promise.all(rolls.map((roll) => fetchAndStore(section, roll)));
    for (let i = 0; i < outcomes.length; i++) {
      lastRoll = rolls[i];
      misses = outcomes[i] === "missing" ? misses + 1 : 0;
      if (misses >= STOP_AFTER) break;
    }

    if (misses >= STOP_AFTER) {
      console.log(`   ${section.prefix}${code}: stopped at ${lastRoll} (${STOP_AFTER} consecutive misses)`);
      break;
    }
  }
}

async function retryMisses() {
  console.log(`Retry mode: loading rolls from ${ONLY_MISSES_FILE}`);
  const rolls = loadMisses(ONLY_MISSES_FILE!);
  console.log(`   ${rolls.length} rolls to re-check\n`);

  let cursor = 0;
  let completed = 0;
  const workerCount = Math.min(CONCURRENCY, rolls.length);
  await Promise.all(
    Array.from({ length: workerCount }, () => (async () => {
      for (;;) {
        const i = cursor++;
        if (i >= rolls.length) return;
        const roll = rolls[i];
        const section = detectSectionForRoll(roll);
        if (!section) continue;

        await fetchAndStore(section, roll);
        completed++;

        if (completed % 25 === 0) {
          console.log(
            `   retried: ${completed}/${rolls.length} · saved: ${saved} · still missing: ${notFound} · errors: ${errors}`
          );
          persistMisses("retry");
        }
      }
    })())
  );

  persistMisses("retry-final");
  console.log(`\nDone. saved: ${saved} · still missing: ${notFound} · errors: ${errors}`);
  console.log(`Unresolved rolls remain listed in ${MISSES_FILE}`);
}

async function main() {
  if (ONLY_MISSES_FILE) {
    await retryMisses();
    return;
  }

  console.log(
    UPDATE
      ? `UPDATE mode · academic ${academicYear} · B.Tech ${UPDATE_BTECH_YEARS.map((y) => `20${y}`).join(", ")} · Dual ${UPDATE_DUAL_YEARS.map((y) => `20${y}`).join(", ")} · concurrency ${CONCURRENCY}`
      : `FULL mode · years ${TARGET_YEARS.map((y) => `20${y}`).join(", ")} · concurrency ${CONCURRENCY}`
  );
  if (UPDATE && !FORCE && UPDATE_SINCE) {
    console.log(`   rolls refreshed since ${UPDATE_SINCE} will be skipped (FORCE=1 to ignore)`);
  }
  console.log("Discovering sections from results.nith.ac.in...\n");

  const sections = await discoverSections();
  const yearsSet = new Set(TARGET_YEARS);
  const target = sections
    .filter((s) => {
      if (s.program !== "btech" && s.program !== "dual") return false;
      return yearsSet.has(s.prefix.slice(0, 2));
    })
    .sort(
      (a, b) =>
        Number(b.prefix.slice(0, 2)) - Number(a.prefix.slice(0, 2)) ||
        (a.program === b.program ? 0 : a.program === "btech" ? -1 : 1)
    );

  if (target.length === 0) {
    console.error(`No matching sections discovered for ${TARGET_YEARS.map((y) => `20${y}`).join(", ")}.`);
    console.error("The portal may not have published these results yet. Run `npm run results:check`.");
    process.exit(1);
  }

  const foundYears = new Set(target.map((s) => s.prefix.slice(0, 2)));
  for (const year of TARGET_YEARS) {
    if (!foundYears.has(year)) console.log(`   No portal section for 20${year} yet.`);
  }

  for (const section of target) {
    const codes = codesForSection(section);
    if (codes.length === 0) continue;
    console.log(`   20${section.prefix.slice(0, 2)} ${section.program === "dual" ? "Dual" : "B.Tech"} ${codes.join(", ")} → ${section.url}`);
  }

  let done = new Set<string>();
  let refreshedSince: Set<string> | null = null;
  const maxByCode = UPDATE ? await loadMaxRolls() : new Map<string, number>();

  if (UPDATE && !FORCE && UPDATE_SINCE) {
    console.log("\nLoading rolls already refreshed in this update window...");
    refreshedSince = await loadRollSet(UPDATE_SINCE);
    console.log(`   ${refreshedSince.size} recently refreshed rolls will be skipped\n`);
  } else if (!UPDATE && !FORCE) {
    console.log("\nLoading already-scraped rolls (resume support)...");
    done = await loadRollSet();
    console.log(`   ${done.size} already in DB\n`);
  } else {
    console.log("\nFORCE mode: every targeted roll will be re-scraped and upserted.\n");
  }

  const claimed = new Set<string>();
  console.log("");

  for (const section of target) {
    const codes = codesForSection(section);
    for (const code of codes) {
      await runCode(section, code, done, refreshedSince, claimed, maxByCode);
    }
  }

  persistMisses(UPDATE ? "update-final" : "crawl-final");
  console.log(`\nDone. saved: ${saved} · not found: ${notFound} · errors: ${errors}`);

  if (UPDATE && saved === 0 && errors === 0) {
    console.log("No results were saved. The portal may not have published this semester yet.");
  }
  console.log(`Unfetchable rolls saved to ${MISSES_FILE} (retry with ONLY_MISSES=${MISSES_FILE})`);
}

main().catch((err) => {
  persistMisses("crashed");
  console.error("Fatal:", err);
  process.exit(1);
});
