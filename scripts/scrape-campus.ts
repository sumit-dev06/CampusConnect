/**
 * Campus portal mirror — scrapes announcements, academic notices, exam
 * schedules, syllabus and timetable PDFs from nith.ac.in, mirrors the PDFs
 * into Supabase storage (campus-docs bucket), and upserts everything into the
 * campus_notices table. Resume-aware: already-mirrored PDFs are skipped.
 *
 * Usage:
 *   npm run scrape:campus
 *   DELAY_MS=0 npm run scrape:campus   # no politeness delay
 */

import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import {
  CAMPUS_SOURCES,
  scrapeCampusSource,
  scrapeHomepageSections,
  type CampusNotice,
} from "../src/lib/nith-scraper";

const MAX_PDF_BYTES = 15 * 1024 * 1024;
const BUCKET = "campus-docs";
const DB_TABLE = 'campus_notices';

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

const DELAY_MS = parseInt(process.env.DELAY_MS || "300", 10);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const supabase = createClient(URL, KEY);

async function fetchWithRetry(url: string, attempts = 4): Promise<Response> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, {
        headers: {
          "user-agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
        },
      });
      if (res.ok) return res;
      lastErr = new Error(`HTTP ${res.status}`);
    } catch (err) {
      lastErr = err;
    }
    await sleep(800 * (i + 1));
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

async function existingMirrors(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  let from = 0;
  for (;;) {
    const { data, error } = await supabase
      .from("campus_notices")
      .select("source_url, file_url")
      .range(from, from + 999);
    if (error || !data) break;
    data.forEach((r) => {
      if (r.file_url) map.set(r.source_url, r.file_url);
    });
    if (data.length < 1000) break;
    from += 1000;
  }
  return map;
}

async function mirrorPdf(url: string): Promise<string | null> {
  let res: Response;
  try {
    res = await fetchWithRetry(url);
  } catch {
    console.log(`   mirror failed for ${url} (portal refused)`);
    return null;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.byteLength > MAX_PDF_BYTES) return null;

  const digest = createHash("md5").update(url).digest("hex").slice(0, 16);
  const ext = /\.pdf($|\.)/i.test(url) ? "pdf" : "bin";
  const path = `docs/${digest}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, buf, {
    contentType: res.headers.get("content-type") || "application/pdf",
    upsert: true,
  });
  if (error) {
    console.log(`   mirror failed for ${url}: ${error.message}`);
    return null;
  }
  return `${URL}/storage/v1/object/public/${BUCKET}/${path}`;
}

async function main() {
  console.log("Fetching notices from nith.ac.in...\n");

  const notices: CampusNotice[] = [];
  let position = 0;
  for (const source of CAMPUS_SOURCES) {
    let sourceNotices: CampusNotice[] = [];
    try {
      sourceNotices = await scrapeCampusSource(source);
    } catch {
      console.log(`   skipped ${source.url} (portal hiccup)`);
    }
    sourceNotices.forEach((n, i) => notices.push({ ...n, position: position + i }));
    position += sourceNotices.length;
  }
  const homepage = await scrapeHomepageSections();
  homepage.forEach((n) => notices.push({ ...n, position: null }));

  console.log(
    `Parsed ${notices.length} notices from ${CAMPUS_SOURCES.length} listing pages + homepage sections.`
  );

  console.log("Loading already-mirrored PDFs...");
  const mirrored = await existingMirrors();

  console.log("Resetting positions (official page order is re-applied this run)...");
  await supabase.from("campus_notices").update({ position: null }).not("position", "is", null);

  let saved = 0;
  let newMirrors = 0;
  let skipped = 0;
  let errors = 0;
  const byCategory: Record<string, number> = {};
  const upsertedUrls = new Set<string>();

  for (const notice of notices) {
    if (upsertedUrls.has(notice.source_url)) continue;
    upsertedUrls.add(notice.source_url);
    byCategory[notice.category] = (byCategory[notice.category] || 0) + 1;
    const isPdf = /\.pdf($|\?)/i.test(notice.source_url);

    let fileUrl: string | null = mirrored.get(notice.source_url) ?? null;
    if (isPdf && !fileUrl) {
      fileUrl = await mirrorPdf(notice.source_url);
      if (fileUrl) {
        newMirrors++;
        mirrored.set(notice.source_url, fileUrl);
      }
      await sleep(DELAY_MS);
    } else if (isPdf && fileUrl) {
      skipped++;
    }

    const payload: Record<string, unknown> = {
      category: notice.category,
      title: notice.title,
      source_url: notice.source_url,
      notice_date: notice.notice_date || null,
      position: notice.position ?? null,
    };
    if (fileUrl) payload.file_url = fileUrl;

    const { error } = await supabase.from("campus_notices").upsert(payload, {
      onConflict: "category,source_url",
    });
    if (error) {
      errors++;
      console.log(`   upsert failed: ${error.message}`);
    } else {
      saved++;
    }
  }

  console.log(`\nDone. saved: ${saved} · mirrored: ${newMirrors} · skipped already-mirrored: ${skipped} · errors: ${errors}`);
  console.log(`By category: ${Object.entries(byCategory).map(([c, n]) => `${c}: ${n}`).join(" · ")}`);
  console.log("Re-run any time — new documents get mirrored, existing ones stay.");
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
