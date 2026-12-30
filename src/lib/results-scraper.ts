export type ResultSubject = { name: string; code: string; subPoint: string; grade: string; subGp: string };
export type ResultSemester = { semester: string; sgpi: string; cgpi: string; subjects: ResultSubject[] };
export type ParsedResult = {
  rollNo: string;
  studentName: string;
  details: ResultSemester[];
};

export const BRANCH_CODES = ["BEC", "DEC", "BCS", "DCS", "BME", "BCE", "BEE", "BMA", "BMS", "BAR", "BPH", "BCH"];
export const YEARS = ["20", "21", "22", "23", "24", "25", "26"];

export type Section = { prefix: string; program: "btech" | "dual" | "mtech" | "msc" | "mba"; url: string };

const REQUEST_TIMEOUT_MS = 4_000;
const SCRAPE_ATTEMPTS = 3;

async function fetchTextWithTimeout(input: string, init?: RequestInit) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const headers = new Headers(init?.headers);
  headers.set("Connection", "close");
  try {
    const res = await fetch(input, { ...init, headers, signal: controller.signal });
    return { ok: res.ok, status: res.status, text: await res.text() };
  } finally {
    clearTimeout(timer);
  }
}

export async function discoverSections(): Promise<Section[]> {
  let html = "";
  let lastError: unknown;
  for (let i = 0; i < SCRAPE_ATTEMPTS; i++) {
    try {
      const attempt = await fetchTextWithTimeout("http://results.nith.ac.in/", { cache: "no-store" });
      if (attempt.ok) {
        html = attempt.text;
        break;
      }
      lastError = new Error(`Portal home returned ${attempt.status}`);
    } catch (err) {
      lastError = err;
    }
    if (i + 1 < SCRAPE_ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, 500 * (i + 1)));
    }
  }
  if (!html) throw lastError ?? new Error("Portal home request failed");
  const sections: Section[] = [];

  const linkRe = /<a href="(http:\/\/results\.nith\.ac\.in\/([a-z0-9]+)\/studentresult\/index\.asp)"[^>]*>\s*([^<]*?)\s*<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = linkRe.exec(html)) !== null) {
    const url = match[1].replace(/\/index\.asp$/, "");
    const id = match[2];
    const label = match[3] || "";
    const startMatch = label.match(/Start from\s*(\d{2})([A-Z]*)/i);
    if (!startMatch) continue;
    const prefix = startMatch[1] + startMatch[2];
    const program = id.startsWith("scheme")
      ? "btech"
      : id.startsWith("dualdegree")
        ? "dual"
        : id.startsWith("mtech")
          ? "mtech"
          : id.startsWith("msc")
            ? "msc"
            : "mba";
    sections.push({ prefix, program, url });
  }
  return sections;
}

export function detectSectionForRoll(rollNo: string): Section | null {
  const upper = rollNo.toUpperCase().trim();
  const m = upper.match(/^(\d{2})([A-Z]{2,3})\d+$/);
  if (!m) return null;
  const year = m[1];
  const code = m[2];
  const isMtech = code.startsWith("M") && !code.startsWith("MB");
  const isMba = code.startsWith("MB");
  const isOldDual = code.startsWith("D") && Number(year) <= 22;

  const program: Section["program"] = isMtech ? "mtech" : isMba ? "mba" : isOldDual ? "dual" : "btech";
  const folder = isMtech ? `mtech${year}` : isMba ? `mba${year}` : isOldDual ? `dualdegree${year}` : `scheme${year}`;
  return {
    prefix: upper.slice(0, 2),
    program,
    url: `http://results.nith.ac.in/${folder}/studentresult`,
  };
}

export function buildCandidates(sections: Section[], maxRoll = 100): string[] {
  const candidates: string[] = [];
  for (const section of sections) {
    if (section.program === "mtech" || section.program === "msc" || section.program === "mba" || section.program === "dual") continue;
    
    if (section.program === "btech") {
      // 1. Generate standard B.Tech rolls (up to maxRoll)
      const bCodes = BRANCH_CODES.filter((c) => c.startsWith("B"));
      for (const code of bCodes) {
        for (let n = 1; n <= maxRoll; n++) {
          candidates.push(`${section.prefix}${code}${String(n).padStart(3, "0")}`);
        }
      }
      
      // 2. Generate Dual Degree rolls (only DEC and DCS, max 40 students)
      const dCodes = ["DEC", "DCS"];
      for (const code of dCodes) {
        for (let n = 1; n <= 40; n++) {
          candidates.push(`${section.prefix}${code}${String(n).padStart(3, "0")}`);
        }
      }
    }
  }
  return candidates;
}

export function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, "|")
    .replace(/\|+/g, "|")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\|\s*/g, "|")
    .replace(/^\|+|\|+$/g, "");
}

export function parseResult(raw: string): ParsedResult {
  const cells = raw.split("|").map((c) => c.trim());

  const nextNonEmpty = (from: number) => {
    for (let i = from; i < cells.length; i++) if (cells[i]) return cells[i];
    return "";
  };

  const pick = (label: string) => {
    const idx = cells.findIndex((c) => c.toUpperCase().includes(label));
    return idx >= 0 ? nextNonEmpty(idx + 1) : "";
  };

  const rollNo = pick("ROLL NUMBER");
  const studentName = pick("STUDENT NAME");

  const details: ResultSemester[] = [];

  const semesterMatches = [...raw.matchAll(/Semester\s*:\s*(S\d+)/g)];
  semesterMatches.forEach((match, i) => {
    const start = match.index ?? 0;
    const end = i + 1 < semesterMatches.length ? (semesterMatches[i + 1].index ?? raw.length) : raw.length;
    const block = raw.slice(start, end);
    const bc = block.split("|").map((c) => c.trim());

    const next = (from: number) => {
      for (let k = from; k < bc.length; k++) if (bc[k]) return bc[k];
      return "";
    };

    const sgpiIdx = bc.findIndex((c) => c.includes("SGPI"));
    const cgpiIdx = bc.findIndex((c) => c.includes("CGPI"));
    const sgpi = sgpiIdx >= 0 ? next(sgpiIdx + 1).replace("SGPI TOTAL", "").trim() : "";
    const cgpi = cgpiIdx >= 0 ? next(cgpiIdx + 1) : "";

    const subjects: ResultSubject[] = [];
    for (let idx = 0; idx < bc.length; idx++) {
      if (!/^[A-Z]{2,3}-\d{3}$/i.test(bc[idx])) continue;
      const name = prevName(bc, idx);
      if (/^\d+$/.test(name)) continue;
      const subPoint = next(idx + 1);
      const grade = next(idx + 3);
      const subGp = next(idx + 5);
      if (name && grade) {
        subjects.push({ name, code: bc[idx], subPoint, grade, subGp });
        idx += 5;
      }
    }

    details.push({ semester: match[1], sgpi, cgpi, subjects });
  });

  return { rollNo, studentName, details };
}

function prevName(cells: string[], codeIdx: number) {
  for (let i = codeIdx - 1; i >= 0; i--) {
    if (cells[i]) return cells[i];
  }
  return "";
}

type SectionTokens = { csrf: string; requestVerification: string; fetchedAt: number };

const TOKEN_TTL_MS = 10 * 60 * 1000;
const tokenCache = new Map<string, SectionTokens>();
const tokenFetches = new Map<string, Promise<SectionTokens>>();

function validRoll(rollNo: string) {
  return /^\d{2}[A-Z]{2,3}\d{1,4}$/i.test(rollNo);
}

async function loadTokens(base: string): Promise<SectionTokens> {
  const res = await fetchTextWithTimeout(`${base}/index.asp`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Section page returned ${res.status}`);
  const html = res.text;
  return {
    csrf: html.match(/name="CSRFToken" value="([^"]+)"/)?.[1] ?? "",
    requestVerification:
      html.match(/name="RequestVerificationToken" type="hidden"\s+value="([^"]+)"/)?.[1] ?? "",
    fetchedAt: Date.now(),
  };
}

async function getTokens(base: string, force = false): Promise<SectionTokens> {
  const cached = tokenCache.get(base);
  if (!force && cached && Date.now() - cached.fetchedAt < TOKEN_TTL_MS) return cached;
  const pending = tokenFetches.get(base);
  if (!force && pending) return pending;

  const promise = loadTokens(base)
    .then((tokens) => {
      tokenCache.set(base, tokens);
      tokenFetches.delete(base);
      return tokens;
    })
    .catch((err) => {
      tokenFetches.delete(base);
      throw err;
    });
  tokenFetches.set(base, promise);
  return promise;
}

async function postRoll(base: string, rollNo: string, tokens: SectionTokens): Promise<string> {
  const body = new URLSearchParams();
  body.set("RollNumber", rollNo.toUpperCase());
  body.set("CSRFToken", tokens.csrf);
  body.set("RequestVerificationToken", tokens.requestVerification);
  body.set("B1", "Submit");

  const res = await fetchTextWithTimeout(`${base}/result.asp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Referer: `${base}/index.asp`,
      "User-Agent": "Mozilla/5.0 (CampusConnect NITH scraper)",
    },
    body,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Result request returned ${res.status}`);
  return res.text;
}

export async function scrapeRoll(section: Section, rollNo: string): Promise<ParsedResult> {
  const base = section.url;
  const wanted = rollNo.trim().toUpperCase();
  const noResultRe = /Kindly Check the Roll Number|Try Again with Correct Roll Number/i;

  const attempt = async (forceTokens: boolean) => {
    const tokens = await getTokens(base, forceTokens);
    const text = stripHtml(await postRoll(base, rollNo, tokens));
    return { parsed: parseResult(text), noResultPage: noResultRe.test(text) };
  };

  let lastError: unknown;
  for (let i = 0; i < SCRAPE_ATTEMPTS; i++) {
    try {
      let { parsed, noResultPage } = await attempt(i > 0);
      const firstMatches =
        validRoll(parsed.rollNo) && parsed.rollNo.trim().toUpperCase() === wanted;

      if (!noResultPage && !firstMatches) {
        ({ parsed, noResultPage } = await attempt(true));
      }

      if (noResultPage || !validRoll(parsed.rollNo)) {
        return { rollNo: "", studentName: "", details: [] };
      }
      if (parsed.rollNo.trim().toUpperCase() !== wanted) {
        throw new Error(`Result page returned ${parsed.rollNo} for requested ${wanted}`);
      }
      if (!parsed.details.length) {
        throw new Error(`Result page for ${wanted} has no semester data`);
      }
      return parsed;
    } catch (err) {
      lastError = err;
      if (i + 1 < SCRAPE_ATTEMPTS) {
        await new Promise((resolve) => setTimeout(resolve, 400 * (i + 1)));
      }
    }
  }
  throw lastError;
}
