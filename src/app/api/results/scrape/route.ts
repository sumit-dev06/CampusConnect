import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
export const runtime = "edge";

import { detectSectionForRoll, scrapeRoll } from "@/lib/results-scraper";

const MAX_PER_MINUTE = 10;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const window = hits.get(ip)?.filter((t) => now - t < 60_000) ?? [];
  if (window.length >= MAX_PER_MINUTE) return true;
  window.push(now);
  hits.set(ip, window);
  return false;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Wait a minute and try again." },
      { status: 429 }
    );
  }

  const { rollNo } = await request.json();
  if (!rollNo || typeof rollNo !== "string") {
    return NextResponse.json({ error: "Roll number required" }, { status: 400 });
  }

  const section = detectSectionForRoll(rollNo);
  if (!section) {
    return NextResponse.json({ error: "Invalid roll number format" }, { status: 400 });
  }

  try {
    const parsed = await scrapeRoll(section, rollNo);
    if (!parsed.rollNo) {
      return NextResponse.json({ error: "Result not found for this roll number" }, { status: 404 });
    }

    const supabase = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!
    );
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
      return NextResponse.json({ error: "Could not save result: " + error.message }, { status: 500 });
    }

    return NextResponse.json({ data: parsed });
  } catch (err) {
    console.error("scrape failed", err);
    return NextResponse.json(
      { error: "Scraping failed. NITH portal may be down or the roll number is wrong." },
      { status: 502 }
    );
  }
}
