export type ResultSubject = { name: string; code: string; subPoint: string; grade: string; subGp: string };
export type ResultSemester = { semester: string; sgpi: string; cgpi: string; subjects: ResultSubject[] };
export type ParsedResult = {
  rollNo: string;
  studentName: string;
  details: ResultSemester[];
};

export const BRANCH_CODES = ["BEC", "DEC", "BCS", "DCS", "BME", "BCE", "BEE", "BMA", "BMS", "BAR", "BPH", "BCH"];
export const YEARS = ["20", "21", "22", "23", "24", "25"];

export type Section = { prefix: string; program: "btech" | "dual" | "mtech" | "msc" | "mba"; url: string };

export async function discoverSections(): Promise<Section[]> {
  const res = await fetch("http://results.nith.ac.in/", { cache: "no-store" });
  const html = await res.text();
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

  // Dual degree (DCS, DEC) is hosted under the standard "scheme" (B.Tech) URL for that year.
  const program = isMtech ? "mtech" : isMba ? "mba" : "btech";
  return {
    prefix: upper.slice(0, 2),
    program,
    url: `http://results.nith.ac.in/${isMtech ? "mtech" : isMba ? "mba" : "scheme"}${year}/studentresult`,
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

export async function scrapeRoll(section: Section, rollNo: string): Promise<ParsedResult> {
  const base = section.url;

  const formRes = await fetch(`${base}/index.asp`, { cache: "no-store" });
  if (!formRes.ok) throw new Error(`Section page returned ${formRes.status}`);
  const formHtml = await formRes.text();
  const csrfMatch = formHtml.match(/name="CSRFToken" value="([^"]+)"/);
  const csrfToken = csrfMatch ? csrfMatch[1] : "";
  const reqTokenMatch = formHtml.match(/name="RequestVerificationToken" type="hidden"\s+value="([^"]+)"/);
  const reqToken = reqTokenMatch ? reqTokenMatch[1] : "";

  const body = new URLSearchParams();
  body.set("RollNumber", rollNo.toUpperCase());
  body.set("CSRFToken", csrfToken);
  body.set("RequestVerificationToken", reqToken);
  body.set("B1", "Submit");

  const res = await fetch(`${base}/result.asp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Referer: `${base}/index.asp`,
      "User-Agent": "Mozilla/5.0 (CampusConnect NITH scraper)",
    },
    body,
    cache: "no-store",
  });
  const html = await res.text();
  const parsed = parseResult(stripHtml(html));
  if (!/^\d{2}[A-Z]{2,3}\d{1,4}$/i.test(parsed.rollNo)) {
    return { rollNo: "", studentName: "", details: [] };
  }
  return parsed;
}
