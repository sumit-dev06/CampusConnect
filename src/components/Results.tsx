"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, AlertCircle, ChevronDown, Target, RotateCcw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import RollDecoder from "./RollDecoder";
import GmailLink from "./GmailLink";
import ResultInsights from "./ResultInsights";

type Subject = { name: string; code: string; subPoint: string; grade: string; subGp: string };
type Semester = { semester: string; sgpi: string; cgpi: string; subjects: Subject[] };
export type ResultRow = {
  roll_no: string;
  student_name: string | null;
  details: Semester[];
  fetched_at: string;
};

const gradeColor = (grade: string) => {
  const g = grade.toUpperCase();
  if (g.startsWith("A")) return "text-emerald-700 bg-emerald-50";
  if (g.startsWith("B")) return "text-blue-700 bg-blue-50";
  if (g.startsWith("C")) return "text-amber-700 bg-amber-50";
  if (g.startsWith("D")) return "text-orange-700 bg-orange-50";
  return "text-red-700 bg-red-50";
};

const cgValue = (cgpi: string) => {
  const m = cgpi.match(/=([\d.]+)/);
  return m ? m[1] : cgpi;
};

function ResultCard({ result, secondary = false }: { result: ResultRow; secondary?: boolean }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [target, setTarget] = useState("");

  const toggleSemester = (semester: string) => {
    const next = expanded === semester ? null : semester;
    setExpanded(next);
    if (!next) return;
    window.requestAnimationFrame(() => {
      const node = document.getElementById(`sem-${result.roll_no}-${next}`);
      if (!node) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      node.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    });
  };

  const totalSubjects = result.details.reduce((acc, s) => acc + s.subjects.length, 0);
  const overallCg = result.details.length
    ? cgValue([...result.details].reverse().find((s) => s.cgpi)?.cgpi ?? "")
    : "";
  const sgpiValues = result.details.map((s) => parseFloat(cgValue(s.sgpi))).filter((v) => !Number.isNaN(v));
  const sumSgpi = sgpiValues.reduce((a, b) => a + b, 0);
  const completedSems = sgpiValues.length;
  const nextSem = completedSems + 1;
  const targetValue = parseFloat(target);
  const targetCalc =
    completedSems > 0 && !Number.isNaN(targetValue)
      ? {
          required: targetValue * (completedSems + 1) - sumSgpi,
          maxReachable: (sumSgpi + 10) / (completedSems + 1),
        }
      : null;

  return (
    <div className="card rounded-3xl overflow-hidden">
      <div className="p-6 bg-slate-900 text-white">
        <p className="text-[11px] font-bold uppercase tracking-wider opacity-70">Result</p>
        <h2 className="font-display font-bold text-2xl mt-1">{result.student_name ?? "Student"}</h2>
        <div className="flex flex-wrap gap-x-8 gap-y-1 mt-3 text-sm">
          <p className="flex items-center gap-2">
            <span className="opacity-70 font-semibold">Roll no:</span>
            <span className="font-bold uppercase">{result.roll_no}</span>
            <GmailLink rollNo={result.roll_no} light />
          </p>
          <p>
            <span className="opacity-70 font-semibold">Semesters:</span>{" "}
            <span className="font-semibold">{result.details.length}</span>
          </p>
          <p>
            <span className="opacity-70 font-semibold">Subjects:</span>{" "}
            <span className="font-semibold">{totalSubjects}</span>
          </p>
          {overallCg && (
            <p className="ml-auto">
              <span className="opacity-70 font-semibold">Overall CG:</span>{" "}
              <span className="font-display font-bold text-2xl text-accent-light">{overallCg}</span>
            </p>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        {!secondary && (
          <ResultInsights
            rollNo={result.roll_no}
            details={result.details}
            expanded={expanded}
            onSelectSemester={toggleSemester}
          />
        )}
        {result.details.map((sem) => (
          <div
            key={sem.semester}
            id={`sem-${result.roll_no}-${sem.semester}`}
            className="border border-slate-100 rounded-xl overflow-hidden scroll-mt-24"
          >
            <button
              onClick={() => toggleSemester(sem.semester)}
              aria-expanded={expanded === sem.semester}
              className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition"
            >
              <span className="font-bold text-slate-900">{sem.semester}</span>
              <div className="flex items-center gap-5">
                <span className="text-xs font-bold text-slate-500">
                  SGPI: <span className="text-slate-600">{sem.sgpi || "-"}</span>
                </span>
                <span className="text-xs font-bold text-slate-500">
                  CG: <span className="text-accent">{sem.cgpi ? cgValue(sem.cgpi) : "-"}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${expanded === sem.semester ? "rotate-180" : ""}`}
                />
              </div>
            </button>
            {expanded === sem.semester && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-white text-left text-[10px] uppercase tracking-wider text-slate-400">
                      <th className="p-3">#</th>
                      <th className="p-3">Subject</th>
                      <th className="p-3">Code</th>
                      <th className="p-3 text-center">Sub point</th>
                      <th className="p-3 text-center">Grade</th>
                      <th className="p-3 text-center">Sub GP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sem.subjects.map((sub, i) => (
                      <tr key={i} className="border-t border-slate-50">
                        <td className="p-3 text-slate-400 font-semibold">{i + 1}</td>
                        <td className="p-3 font-bold text-slate-800">{sub.name}</td>
                        <td className="p-3 text-slate-500 font-semibold">{sub.code}</td>
                        <td className="p-3 text-center text-slate-500 font-semibold">{sub.subPoint}</td>
                        <td className="p-3 text-center">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${gradeColor(sub.grade)}`}>
                            {sub.grade}
                          </span>
                        </td>
                        <td className="p-3 text-center font-semibold text-slate-700">{sub.subGp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
        {!secondary && (
          <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-display font-bold text-slate-900">Target CG calculator</p>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Set the overall CG you want, see what SGPI you need in Sem {nextSem}.
                </p>
              </div>
              <span className="hidden sm:inline-flex w-10 h-10 rounded-xl bg-white border border-slate-200 text-accent items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <input
                type="number"
                inputMode="decimal"
                min={0}
                max={10}
                step={0.01}
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="Target CG, e.g. 9.0"
                className="input flex-1"
                aria-label="Target overall CG"
              />
              <span className="text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl px-4 py-3 text-center">
                Current:{" "}
                <span className="text-accent font-bold">
                  {completedSems > 0 ? (sumSgpi / completedSems).toFixed(2) : "-"}
                </span>
              </span>
            </div>
            {targetCalc && (
              <p className="mt-4 text-sm font-semibold text-slate-700">
                {targetCalc.required > 10 ? (
                  <>
                    Sorry, this is not achievable. The best overall you can reach after Sem {nextSem} is{" "}
                    <span className="text-accent font-bold">{targetCalc.maxReachable.toFixed(2)}</span>{" "}
                    (needs a perfect 10 in Sem {nextSem}).
                  </>
                ) : targetCalc.required <= 0 ? (
                  <>
                    Already achieved. Even a{" "}
                    <span className="text-accent font-bold">0 SGPI</span> in Sem {nextSem} keeps you at{" "}
                    {(sumSgpi / (completedSems + 1)).toFixed(2)} overall.
                  </>
                ) : (
                  <>
                    You need <span className="text-accent font-bold">{targetCalc.required.toFixed(2)} SGPI</span>{" "}
                    in Sem {nextSem} to finish with an overall CG of{" "}
                    <span className="text-accent font-bold">{targetValue.toFixed(2)}</span>.
                  </>
                )}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

import { useRouter } from "next/navigation";

export default function Results({ initialRoll, initialData, hideHeading = false }: { initialRoll?: string; initialData?: ResultRow | null; hideHeading?: boolean }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [query, setQuery] = useState(initialRoll || "");
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResultRow | null>(initialData || null);
  const [rdResults, setRdResults] = useState<ResultRow[]>([]);
  const [rdLoading, setRdLoading] = useState<string | null>(null);
  const [rdError, setRdError] = useState<string | null>(null);
  const [recent, setRecent] = useState<ResultRow[]>([]);
  const [suggestions, setSuggestions] = useState<{roll_no: string, student_name: string | null}[]>([]);
  const [leaderBatch, setLeaderBatch] = useState("26");
  const [leaderBranch, setLeaderBranch] = useState("BCS");
  const [leaderSort, setLeaderSort] = useState<"cgpa" | "roll">("cgpa");
  const [filtersReady, setFiltersReady] = useState(false);

  useEffect(() => {
    try {
      const batch = window.sessionStorage.getItem("cc-leader-batch");
      const branch = window.sessionStorage.getItem("cc-leader-branch");
      const sort = window.sessionStorage.getItem("cc-leader-sort");
      if (batch === "26" || batch === "25" || batch === "24" || batch === "23" || batch === "22") setLeaderBatch(batch);
      if (
        branch &&
        ["BCS", "BEC", "BEE", "BME", "BCE", "BCH", "BMA", "BPH", "BMS", "BAR", "DCS", "DEC"].includes(branch)
      )
        setLeaderBranch(branch);
      if (sort === "cgpa" || sort === "roll") setLeaderSort(sort);
    } catch {
      /* private mode: fall back to defaults */
    }
    setFiltersReady(true);
  }, []);

  useEffect(() => {
    if (!filtersReady) return;
    try {
      window.sessionStorage.setItem("cc-leader-batch", leaderBatch);
      window.sessionStorage.setItem("cc-leader-branch", leaderBranch);
      window.sessionStorage.setItem("cc-leader-sort", leaderSort);
    } catch {
      /* private mode: persistence unavailable, filters still work in memory */
    }
  }, [leaderBatch, leaderBranch, leaderSort, filtersReady]);

  const resetFilters = () => {
    setLeaderBatch("26");
    setLeaderBranch("BCS");
    setLeaderSort("cgpa");
  };
  const filtersDefault = leaderBatch === "26" && leaderBranch === "BCS" && leaderSort === "cgpa";

  type OverallRow = { roll_no: string; student_name: string | null; cg: number | null };
  const [leaderRows, setLeaderRows] = useState<OverallRow[]>([]);
  const [leaderLoading, setLeaderLoading] = useState(false);
  const [leaderError, setLeaderError] = useState<string | null>(null);
  const [leaderCgColumn, setLeaderCgColumn] = useState<boolean | null>(null);
  const leaderCgColumnRef = useRef<boolean | null>(null);

  const zerothRankActive =
    leaderBatch === "25" && leaderBranch === "BME" && leaderSort === "cgpa";
  const rankedLeaderRows = leaderRows.map((row, index) => ({ row, rank: index + 1 }));
  const zerothRankIndex = zerothRankActive
    ? rankedLeaderRows.findIndex(({ row }) => row.roll_no.toLowerCase() === "25bme100")
    : -1;
  const displayedLeaderRows =
    zerothRankIndex === -1
      ? rankedLeaderRows
      : [
          { row: rankedLeaderRows[zerothRankIndex].row, rank: 0 },
          ...rankedLeaderRows.filter((_, index) => index !== zerothRankIndex),
        ];

  const fetchSessionId = useRef(0);

  const loadLeader = useCallback(
    async (sessionId: number) => {
      setLeaderLoading(true);
      setLeaderError(null);

      const tryCg = async (useCg: boolean): Promise<void> => {
        const cols = useCg ? "roll_no, student_name, cg" : "roll_no, student_name, details";
        let query = supabase
          .from("results")
          .select(cols)
          .ilike("roll_no", `${leaderBatch}${leaderBranch}%`);
        query =
          useCg && leaderSort === "cgpa"
            ? query.order("cg", { ascending: false, nullsFirst: false })
            : query.order("roll_no", { ascending: true });
        const { data, error } = await query;

        if (sessionId !== fetchSessionId.current) return;

        if (error) {
          if (useCg && error.code === "PGRST204") {
            leaderCgColumnRef.current = false;
            return void tryCg(false);
          }
          setLeaderError(error.message);
          return;
        }

        if (useCg) leaderCgColumnRef.current = true;
        const mapped: OverallRow[] = (data ?? []).map(
          (r: { roll_no: string; student_name: string | null; cg?: number | null; details?: Semester[] }) =>
            useCg
              ? { roll_no: r.roll_no, student_name: r.student_name, cg: r.cg ?? null }
              : {
                  roll_no: r.roll_no,
                  student_name: r.student_name,
                  cg: r.details?.length
                    ? parseFloat(cgValue([...r.details].reverse().find((s) => s.cgpi)?.cgpi ?? "")) || null
                    : null,
                }
        );
        if (leaderSort === "cgpa" && !useCg) {
          mapped.sort((a, b) => (b.cg ?? 0) - (a.cg ?? 0));
        }
        setLeaderRows(mapped);
      };

      await tryCg(leaderCgColumnRef.current !== false);
      if (sessionId === fetchSessionId.current) {
        setLeaderLoading(false);
        setLeaderCgColumn(leaderCgColumnRef.current);
      }
    },
    [supabase, leaderSort, leaderBatch, leaderBranch]
  );

  useEffect(() => {
    if (!filtersReady) return;
    fetchSessionId.current += 1;
    setLeaderRows([]);
    setLeaderError(null);
    void loadLeader(fetchSessionId.current);
  }, [leaderBatch, leaderBranch, leaderSort, loadLeader, filtersReady]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      const { data } = await supabase
        .from("results")
        .select("*")
        .order("fetched_at", { ascending: false })
        .limit(8);
      if (!ignore && data) setRecent(data);
    })();
    return () => {
      ignore = true;
    };
  }, [supabase]);

  useEffect(() => {
    const searchName = async () => {
      const q = query.trim();
      if (q.length >= 3 && !q.match(/\d/)) {
        const { data } = await supabase
          .from("results")
          .select("roll_no, student_name")
          .ilike("student_name", `%${q}%`)
          .limit(5);
        setSuggestions(data || []);
      } else {
        setSuggestions([]);
      }
    };
    const t = setTimeout(searchName, 300);
    return () => clearTimeout(t);
  }, [query, supabase]);

  const loadRoll = useCallback(
    async (roll: string, into: "main" | "rd") => {
      const normalized = roll.trim().toLowerCase();
      if (!normalized) return;

      if (!normalized.match(/^\d{2}[a-z]{3,4}\d+$/)) {
        const msg = "That doesn't look like a NITH roll number. Expected format: 25BEC102 (2-digit year + branch code + number).";
        if (into === "main") {
          setError(msg);
          setSearching(false);
        } else {
          setRdError(msg);
          setRdLoading(null);
        }
        return;
      }

      if (into === "main") {
        setSearching(true);
        setResult(null);
        setRdResults([]);
        setRdLoading(null);
        setRdError(null);
      } else {
        setRdLoading(normalized);
        setRdError(null);
      }
      setError(null);

      const deliver = (row: ResultRow) => {
        if (into === "main") {
          setResult(row);
          if (row.student_name) {
            document.title = `${row.roll_no.toUpperCase()} - ${row.student_name} | NIT Hamirpur Result`;
          }
        } else {
          setRdResults([row]);
        }
      };

      const { data: cached } = await supabase
        .from("results")
        .select("*")
        .eq("roll_no", normalized)
        .maybeSingle();
      if (cached) {
        deliver(cached);
        if (into === "main") setSearching(false);
        else setRdLoading(null);
        return;
      }

      if (into === "main") setSearching(false);
      else setRdLoading(null);
      const msg = "Result not available on the college website for this roll number.";
      if (into === "main") setError(msg);
      else setRdError(msg);
    },
    [supabase]
  );

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;
    if (q.match(/^\d{2}[a-z]{3,4}\d+$/)) {
      router.push(`/results/${q}`);
    } else if (suggestions.length > 0) {
      // If they typed a name and hit enter, take them to the best match
      setQuery(suggestions[0].roll_no);
      setSuggestions([]);
      router.push(`/results/${suggestions[0].roll_no}`);
    } else {
      setError("That doesn't look like a NITH roll number. Expected format: 25BEC102 (2-digit year + branch code + number), or search by student name.");
    }
  };

  useEffect(() => {
    if (initialRoll && !initialData) {
      void loadRoll(initialRoll, "main");
    }
  }, [initialRoll, initialData, loadRoll]);

  return (
    <div className="flex flex-col gap-6 pb-20 max-w-4xl mx-auto w-full">
      {!hideHeading && (
        <div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">Results & Leaderboard</h1>
        </div>
      )}

      <form onSubmit={handleSearch} className="card p-5">
        <label className="field-label">Search by roll number</label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. 25bec102 or Rahul"
              className="input pl-12 uppercase font-bold tracking-wide"
            />
            {suggestions.length > 0 && (
              <div className="absolute top-full mt-2 w-full bg-white border border-slate-200 shadow-xl rounded-2xl overflow-hidden z-50">
                {suggestions.map(s => (
                  <button
                    key={s.roll_no}
                    type="button"
                    onClick={() => {
                      setQuery(s.roll_no);
                      setSuggestions([]);
                      router.push(`/results/${s.roll_no}`);
                    }}
                    className="w-full text-left px-5 py-3 hover:bg-slate-50 border-b border-slate-100 last:border-0 flex justify-between items-center transition"
                  >
                    <span className="font-bold text-slate-800 capitalize">{s.student_name?.toLowerCase()}</span>
                    <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-1 rounded-md uppercase">{s.roll_no}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="submit"
            disabled={searching || !query.trim()}
            className="btn btn-ink px-8 py-3"
          >
            {searching ? "Fetching..." : "Search"}
          </button>
        </div>
        {error && (
          <p className="mt-3 text-sm font-semibold text-red-600 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </p>
        )}
      </form>

      {result && <ResultCard result={result} />}

      <div className="card rounded-3xl p-6 sm:p-8 mt-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display font-bold text-2xl text-slate-900">Directory & Leaderboard</h2>
            <p className="text-slate-500 text-sm font-medium mt-1">
              Explore all students, rank by CG or browse by roll number.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select className="input py-2 pl-4 pr-8 bg-slate-50 cursor-pointer text-sm" value={leaderBatch} onChange={e => setLeaderBatch(e.target.value)}>
              <option value="26">2026</option>
              <option value="25">2025</option>
              <option value="24">2024</option>
              <option value="23">2023</option>
              <option value="22">2022</option>
            </select>
            <select className="input py-2 pl-4 pr-8 bg-slate-50 cursor-pointer text-sm" value={leaderBranch} onChange={e => setLeaderBranch(e.target.value)}>
              <option value="BCS">CSE</option>
              <option value="BEC">ECE</option>
              <option value="BEE">EE</option>
              <option value="BME">ME</option>
              <option value="BCE">Civil (CE)</option>
              <option value="BCH">Chemical</option>
              <option value="BMA">MNC / MA</option>
              <option value="BPH">Engineering Physics (EP)</option>
              <option value="BMS">Material Science (MS)</option>
              <option value="BAR">Arch (AR)</option>
              <option value="DCS">Dual CSE (DCS)</option>
              <option value="DEC">Dual ECE (DEC)</option>
            </select>
            <select className="input py-2 pl-4 pr-8 bg-slate-50 cursor-pointer text-sm font-bold text-accent" value={leaderSort} onChange={e => setLeaderSort(e.target.value as "cgpa" | "roll")}>
              <option value="cgpa">Sort: Rank (CGPA)</option>
              <option value="roll">Sort: Roll No.</option>
            </select>
            {!filtersDefault && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn btn-ghost py-2 px-4 text-sm"
                aria-label="Reset filters"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          {displayedLeaderRows.map(({ row: r, rank }, i) => (
            <button
              key={r.roll_no}
              onClick={() => {
                router.push(`/results/${r.roll_no}`);
                setQuery(r.roll_no);
              }}
              className="w-full flex items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-100 hover:border-accent hover:shadow-sm transition text-left group"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${leaderSort === "cgpa" && i < 3 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                  {leaderSort === "cgpa" ? rank : "-"}
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 group-hover:text-accent transition capitalize truncate">{r.student_name?.toLowerCase() || "Unknown"}</p>
                  <p className="text-xs font-semibold text-slate-400 uppercase mt-0.5">{r.roll_no}</p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-display font-bold text-xl text-accent leading-none">{r.cg !== null ? r.cg.toFixed(2) : "N/A"}</p>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-1">CGPA</p>
              </div>
            </button>
          ))}
          {leaderLoading && (
            <div className="py-6 flex justify-center">
              <span className="w-7 h-7 border-4 border-accent border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          {leaderRows.length === 0 && !leaderLoading && (
            <p className="text-center text-slate-500 py-8 font-medium">
              {leaderError ?? "No results found yet."}
            </p>
          )}
        </div>
        
        {leaderCgColumn === false && (
          <p className="mt-3 text-xs font-semibold text-slate-400">
            Ranking loads in roll order until the <code>cg</code> column migration is applied (see scripts/add-results-cg.sql).
          </p>
        )}
      </div>

      {result && (
        <RollDecoder
          key={result.roll_no}
          initialRoll={result.roll_no}
          onSelect={(roll) => void loadRoll(roll, "rd")}
        />
      )}

      {rdLoading && (
        <div className="card rounded-2xl p-5 flex items-center gap-3 text-sm font-semibold text-slate-500">
          <span className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin shrink-0" />
          Fetching {rdLoading.toUpperCase()}...
        </div>
      )}
      {rdError && (
        <p className="text-sm font-semibold text-red-600 flex items-center gap-1.5 px-1">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {rdError}
        </p>
      )}
      {rdResults.map((r) => (
        <ResultCard key={r.roll_no} result={r} secondary />
      ))}

      {recent.length > 0 && (
        <div>
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">Recently searched</h3>
          <div className="flex flex-wrap gap-2">
            {recent.map((r) => (
              <button
                key={r.roll_no}
                onClick={() => router.push(`/results/${r.roll_no}`)}
                className="px-4 py-2.5 bg-white/70 border border-slate-200/80 rounded-xl text-xs font-bold text-slate-600 hover:bg-white hover:text-accent transition"
              >
                {r.roll_no.toUpperCase()}
                {r.student_name ? ` · ${r.student_name.split(" ")[0]}` : ""}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}