"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, AlertCircle, ChevronDown, Target } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import RollDecoder from "./RollDecoder";
import GmailLink from "./GmailLink";

type Subject = { name: string; code: string; subPoint: string; grade: string; subGp: string };
type Semester = { semester: string; sgpi: string; cgpi: string; subjects: Subject[] };
type ResultRow = {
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

function ResultCard({ result, hideCalculator }: { result: ResultRow; hideCalculator?: boolean }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [target, setTarget] = useState("");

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
        {result.details.map((sem) => (
          <div key={sem.semester} className="border border-slate-100 rounded-xl overflow-hidden">
            <button
              onClick={() => setExpanded(expanded === sem.semester ? null : sem.semester)}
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
        {!hideCalculator && (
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
                    Not achievable. The best overall you can reach after Sem {nextSem} is{" "}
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
        <p className="text-[11px] text-slate-400 font-semibold">
          Source: results.nith.ac.in · fetched {new Date(result.fetched_at).toLocaleString()}
        </p>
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
  
  const [leaderBatch, setLeaderBatch] = useState("25");
  const [leaderBranch, setLeaderBranch] = useState("BEC");
  const [leaderSort, setLeaderSort] = useState<"cgpa" | "roll">("cgpa");
  const [leaderboard, setLeaderboard] = useState<ResultRow[]>([]);
  const [loadingLb, setLoadingLb] = useState(false);

  const isOverall = leaderBatch === "all" || leaderBranch === "all";
  type OverallRow = { roll_no: string; student_name: string | null; cg: number | null };
  const [overallRows, setOverallRows] = useState<OverallRow[]>([]);
  const [overallLoading, setOverallLoading] = useState(false);
  const [overallDone, setOverallDone] = useState(false);
  const [overallError, setOverallError] = useState<string | null>(null);
  const [overallCgColumn, setOverallCgColumn] = useState<boolean | null>(null);
  const overallRowsRef = useRef(0);
  const overallDoneRef = useRef(false);
  const overallCgColumnRef = useRef<boolean | null>(null);
  const overallBusy = useRef(false);
  const overallScrollRef = useRef<HTMLDivElement>(null);
  const overallSentinelRef = useRef<HTMLDivElement>(null);

  const loadOverallPage = useCallback(
    async (from: number, useCg: boolean) => {
      if (overallBusy.current) return;
      overallBusy.current = true;
      setOverallLoading(true);
      setOverallError(null);
      const PAGE_SIZE = 100;
      const cols = useCg ? "roll_no, student_name, cg" : "roll_no, student_name, details";
      let query = supabase
        .from("results")
        .select(cols)
        .ilike("roll_no", "b%")
        .range(from, from + PAGE_SIZE - 1);
      query = useCg
        ? leaderSort === "cgpa"
          ? query.order("cg", { ascending: false, nullsFirst: false })
          : query.order("roll_no", { ascending: true })
        : query.order("roll_no", { ascending: true });
      const { data, error } = await query;
      overallBusy.current = false;
      setOverallLoading(false);

      if (error) {
        if (useCg && error.code === "PGRST204") {
          setOverallCgColumn(false);
          overallCgColumnRef.current = false;
          return void loadOverallPage(from, false);
        }
        setOverallError(error.message);
        return;
      }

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
      setOverallRows((prev) => {
        const next = [...prev, ...mapped];
        overallRowsRef.current = next.length;
        return next;
      });
      overallDoneRef.current = (data?.length ?? 0) < PAGE_SIZE;
      setOverallDone(overallDoneRef.current);
    },
    [supabase, leaderSort]
  );

  useEffect(() => {
    if (!isOverall) return;
    overallRowsRef.current = 0;
    overallDoneRef.current = false;
    setOverallRows([]);
    setOverallDone(false);
    setOverallError(null);
    void loadOverallPage(0, overallCgColumnRef.current !== false);
  }, [leaderBatch, leaderBranch, leaderSort, isOverall, loadOverallPage]);

  useEffect(() => {
    if (!isOverall) return;
    const el = overallSentinelRef.current;
    const root = overallScrollRef.current;
    if (!el || !root) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !overallDoneRef.current) {
          void loadOverallPage(overallRowsRef.current, overallCgColumnRef.current !== false);
        }
      },
      { root, rootMargin: "300px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [isOverall, loadOverallPage]);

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

  const loadRecent = useCallback(async () => {
    const { data } = await supabase
      .from("results")
      .select("*")
      .order("fetched_at", { ascending: false })
      .limit(8);
    if (data) setRecent(data);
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

  useEffect(() => {
    if (isOverall) return;
    const fetchLb = async () => {
      setLoadingLb(true);
      const prefix = `${leaderBatch}${leaderBranch}`;
      const { data } = await supabase
        .from("results")
        .select("*")
        .ilike("roll_no", `${prefix}%`);
      
      if (data) {
        const sorted = data.sort((a, b) => {
          if (leaderSort === "cgpa") {
            const cgA = a.details.length ? parseFloat(cgValue([...a.details].reverse().find(s => s.cgpi)?.cgpi || "0")) || 0 : 0;
            const cgB = b.details.length ? parseFloat(cgValue([...b.details].reverse().find(s => s.cgpi)?.cgpi || "0")) || 0 : 0;
            return cgB - cgA;
          } else {
            return a.roll_no.localeCompare(b.roll_no);
          }
        });
        setLeaderboard([...sorted]); // Remove the top 10 limit to show full directory
      }
      setLoadingLb(false);
    };
    fetchLb();
  }, [leaderBatch, leaderBranch, leaderSort, supabase, isOverall]);

  const loadRoll = useCallback(
    async (roll: string, into: "main" | "rd") => {
      const normalized = roll.trim().toLowerCase();
      if (!normalized) return;
      if (into === "main") {
        setSearching(true);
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

      const res = await fetch("/api/results/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rollNo: normalized }),
      });
      const json = await res.json();
      if (into === "main") setSearching(false);
      else setRdLoading(null);

      if (!res.ok) {
        const msg = json.error ?? "Something went wrong.";
        if (into === "main") setError(msg);
        else setRdError(msg);
        return;
      }
      deliver(json.data);
      if (into === "main") void loadRecent();
    },
    [supabase, loadRecent]
  );

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (q) {
      if (q.match(/^\d{2}[a-z]{3,4}\d+$/)) {
        router.push(`/results/${q}`);
      } else if (suggestions.length > 0) {
        // If they typed a name and hit enter, take them to the best match
        setQuery(suggestions[0].roll_no);
        setSuggestions([]);
        router.push(`/results/${suggestions[0].roll_no}`);
      }
    }
  };

  useEffect(() => {
    if (initialRoll && !initialData) {
      void loadRoll(initialRoll, "main");
    }
  }, [initialRoll, initialData, loadRoll]);

  const overallSorted = useMemo(() => {
    if (overallCgColumn === false && leaderSort === "cgpa") {
      return [...overallRows].sort((a, b) => (b.cg ?? 0) - (a.cg ?? 0));
    }
    return overallRows;
  }, [overallRows, overallCgColumn, leaderSort]);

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

      {!result && !error && (
        <div className="card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display font-bold text-2xl text-slate-900">Directory & Leaderboard</h2>
              <p className="text-slate-500 text-sm font-medium mt-1">
                {isOverall
                  ? "Every B.Tech roll across all batches, ranked by CG. Loads in pages as you scroll."
                  : "Explore all students by branch."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select className="input py-2 pl-4 pr-8 bg-slate-50 cursor-pointer text-sm" value={leaderBatch} onChange={e => setLeaderBatch(e.target.value)}>
                <option value="all">All batches</option>
                <option value="26">2026</option>
                <option value="25">2025</option>
                <option value="24">2024</option>
                <option value="23">2023</option>
                <option value="22">2022</option>
              </select>
              <select className="input py-2 pl-4 pr-8 bg-slate-50 cursor-pointer text-sm" value={leaderBranch} onChange={e => setLeaderBranch(e.target.value)}>
                <option value="all">All branches (B.Tech)</option>
                <option value="BCS">CSE</option>
                <option value="BEC">ECE</option>
                <option value="BEE">EE</option>
                <option value="BME">ME</option>
                <option value="BCE">Civil</option>
                <option value="BCH">Chemical</option>
                <option value="BMA">MnC</option>
                <option value="BPH">Eng. Physics</option>
                <option value="BMS">Material Science</option>
                <option value="BAR">Arch</option>
                <option value="DCS">Dual CSE</option>
                <option value="DEC">Dual ECE</option>
              </select>
              <select className="input py-2 pl-4 pr-8 bg-slate-50 cursor-pointer text-sm font-bold text-accent" value={leaderSort} onChange={e => setLeaderSort(e.target.value as "cgpa" | "roll")}>
                <option value="cgpa">Sort: Rank (CGPA)</option>
                <option value="roll">Sort: Roll No.</option>
              </select>
            </div>
          </div>

          {isOverall ? (
            <div ref={overallScrollRef} className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {overallSorted.map((r, i) => (
                <button
                  key={r.roll_no}
                  onClick={() => router.push(`/results/${r.roll_no}`)}
                  className="w-full flex items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-100 hover:border-accent hover:shadow-sm transition text-left group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${leaderSort === "cgpa" && i < 3 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                      {leaderSort === "cgpa" ? i + 1 : "-"}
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
              {overallLoading && (
                <div className="py-6 flex justify-center">
                  <span className="w-7 h-7 border-4 border-accent border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              {overallDone && overallRows.length > 0 && (
                <p className="text-center text-xs font-semibold text-slate-400 py-4">All students loaded.</p>
              )}
              {overallRows.length === 0 && !overallLoading && (
                <p className="text-center text-slate-500 py-8 font-medium">
                  {overallError ?? "No results found yet."}
                </p>
              )}
              <div ref={overallSentinelRef} className="h-px" aria-hidden />
            </div>
          ) : loadingLb ? (
             <div className="py-12 flex justify-center"><span className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" /></div>
          ) : (
             <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                {leaderboard.map((r, i) => {
                  const cg = r.details.length ? cgValue([...r.details].reverse().find(s => s.cgpi)?.cgpi || "") : "";
                  return (
                    <button key={r.roll_no} onClick={() => router.push(`/results/${r.roll_no}`)} className="w-full flex items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-100 hover:border-accent hover:shadow-sm transition text-left group">
                      <div className="flex items-center gap-4 min-w-0">
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${leaderSort === "cgpa" && i < 3 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                          {leaderSort === "cgpa" ? i + 1 : "-"}
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 group-hover:text-accent transition capitalize truncate">{r.student_name?.toLowerCase() || "Unknown"}</p>
                          <p className="text-xs font-semibold text-slate-400 uppercase mt-0.5">{r.roll_no}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-display font-bold text-xl text-accent leading-none">{cg || "N/A"}</p>
                        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-1">CGPA</p>
                      </div>
                    </button>
                  );
                })}
               {leaderboard.length === 0 && <p className="text-center text-slate-500 py-8 font-medium">No results found for this branch yet.</p>}
             </div>
          )}
          {isOverall && overallCgColumn === false && (
            <p className="mt-3 text-xs font-semibold text-slate-400">
              Ranking loads in roll order until the <code>cg</code> column migration is applied (see scripts/add-results-cg.sql).
            </p>
          )}
        </div>
      )}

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
        <ResultCard key={r.roll_no} result={r} hideCalculator={true} />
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