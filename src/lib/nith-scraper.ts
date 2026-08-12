/**
 * NITH main website scraper (nith.ac.in).
 * Mirrors the college portal: announcements, academic notices, exam schedules,
 * syllabus PDFs, timetables. Everything is cached in Supabase so the campus
 * portal keeps working even when nith.ac.in is slow or down.
 */

export type CampusNotice = {
  category: string;
  title: string;
  source_url: string;
  notice_date?: string | null;
  position?: number | null;
};

export const NITH_BASE = "https://nith.ac.in";

export type CampusSource = { category: string; url: string };

export const CAMPUS_SOURCES: CampusSource[] = [
  { category: "announcements", url: `${NITH_BASE}/all-announcements` },
  { category: "academic", url: `${NITH_BASE}/academic-notices` },
  { category: "exam", url: `${NITH_BASE}/examination-schedules` },
  { category: "syllabus", url: `${NITH_BASE}/bachelor-course-structure-syllabus` },
  { category: "syllabus", url: `${NITH_BASE}/master-course-structure-syllabus` },
  { category: "timetable", url: `${NITH_BASE}/sitePages/topic/1465` },
];

async function fetchPage(url: string): Promise<string> {
  const res = await fetch(url, {
    cache: "no-store",
    headers: { "user-agent": "CampusConnect mirror (student project)" },
  });
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
  return res.text();
}

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&#39;": "'",
  "&quot;": '"',
  "&lt;": "<",
  "&gt;": ">",
  "&ndash;": "-",
  "&mdash;": "-",
  "&nbsp;": " ",
};

export function decodeEntities(raw: string): string {
  let out = raw.replace(/&[a-z0-9#]+;/gi, (ent) => ENTITIES[ent] ?? ent);
  out = out.replace(/\s+/g, " ").trim();
  return out;
}

export function guessNoticeDate(title: string): string | null {
  const m = title.match(/dated\s+(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/i);
  if (!m) return null;
  const month = new Date(`${m[2]} 1, 2000`).getMonth();
  if (Number.isNaN(month)) return null;
  return `${m[3]}-${String(month + 1).padStart(2, "0")}-${String(Number(m[1])).padStart(2, "0")}`;
}

export function extractLinks(html: string, category: string): CampusNotice[] {
  const out: CampusNotice[] = [];
  const re = /<a([^>]+)href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const url = (m[2] || "").trim();
    const attrs = `${m[1]} ${m[3]}`;
    const raw = (m[4] || "")
      .replace(/<img[^>]*>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!url || !/^https?:\/\//.test(url) || raw.length < 8) continue;
    if (/\.(jpe?g|png|gif|webp)(\?|$)/i.test(url)) continue;

    const isDocument = /uploads\//i.test(url) || /\.pdf($|\?)/i.test(url);
    const isNotedLink = /\bnotranslate\b/.test(attrs);
    const isInternalPage = /nith\.ac\.in/i.test(url) && !isDocument;
    if (!isDocument && !isNotedLink && isInternalPage) continue;

    const title = decodeEntities(raw);
    out.push({ category, title, source_url: url, notice_date: guessNoticeDate(title) });
  }
  return out;
}

export async function scrapeHomepageSections(): Promise<CampusNotice[]> {
  const html = await fetchPage(`${NITH_BASE}/`);
  const notices: CampusNotice[] = [];
  const sections: Array<{ heading: string; category: string }> = [
    { heading: "Announcements", category: "announcements" },
    { heading: "Academics / Admissions", category: "academic" },
  ];
  for (const { heading, category } of sections) {
    const start = html.indexOf(`>${heading}<`);
    if (start < 0) continue;
    const end = html.indexOf("<h3", start + heading.length);
    const region = end > start ? html.slice(start, end) : html.slice(start);
    notices.push(...extractLinks(region, category));
  }
  return notices;
}

export async function scrapeCampusSource(source: CampusSource): Promise<CampusNotice[]> {
  const html = await fetchPage(source.url);
  const contentStart = html.lastIndexOf('<section id="content">');
  const region = contentStart > 0 ? html.slice(contentStart) : html;
  return extractLinks(region, source.category);
}

export async function scrapeAllCampus(): Promise<CampusNotice[]> {
  const all: CampusNotice[] = await scrapeHomepageSections();
  for (const source of CAMPUS_SOURCES) {
    try {
      all.push(...(await scrapeCampusSource(source)));
    } catch {
      // portal hiccup on one page should not kill the rest
    }
  }
  return all;
}
