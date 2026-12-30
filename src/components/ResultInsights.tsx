"use client";

import { useEffect, useMemo, useState } from "react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Subject = { name: string; code: string; subPoint: string; grade: string; subGp: string };
type Semester = { semester: string; sgpi: string; cgpi: string; subjects: Subject[] };

type ResultInsightsProps = {
  rollNo: string;
  details: Semester[];
  expanded: string | null;
  onSelectSemester: (semester: string) => void;
};

type RankInfo = { position: number; total: number; year: string; branch: string };

const BRANCH_NAMES: Record<string, string> = {
  BCS: "CSE",
  BEC: "ECE",
  BEE: "EE",
  BME: "ME",
  BCE: "Civil",
  BCH: "Chemical",
  BMA: "MNC",
  BPH: "Engineering Physics",
  BMS: "Material Science",
  BAR: "Architecture",
  DCS: "Dual CSE",
  DEC: "Dual ECE",
};

function indexValue(raw: string) {
  const match = raw.match(/=([\d.]+)/);
  const value = parseFloat(match ? match[1] : raw);
  return Number.isFinite(value) ? value : null;
}

function shortSemester(label: string) {
  const match = label.match(/^S0*(\d+)$/i);
  return match ? `S${match[1]}` : label;
}

export default function ResultInsights({
  rollNo,
  details,
  expanded,
  onSelectSemester,
}: ResultInsightsProps) {
  const supabase = useMemo(() => createClient(), []);

  const semesters = useMemo(
    () =>
      details.map((sem) => ({
        ...sem,
        sgpiNum: indexValue(sem.sgpi),
        cgNum: indexValue(sem.cgpi),
      })),
    [details]
  );

  const scored = semesters.filter((sem) => sem.sgpiNum !== null);
  const best = scored.reduce<(typeof scored)[number] | null>(
    (top, sem) =>
      !top || (sem.sgpiNum ?? 0) > (top.sgpiNum ?? 0) ? sem : top,
    null
  );
  const latest = semesters.length ? semesters[semesters.length - 1] : null;
  const previous = semesters.length > 1 ? semesters[semesters.length - 2] : null;
  const delta =
    latest?.sgpiNum !== null && latest?.sgpiNum !== undefined &&
    previous?.sgpiNum !== null && previous?.sgpiNum !== undefined
      ? Math.round((latest.sgpiNum - previous.sgpiNum) * 100) / 100
      : null;

  const subjectCount = semesters.reduce((sum, sem) => sum + sem.subjects.length, 0);

  const overallCg = useMemo(() => {
    for (let i = semesters.length - 1; i >= 0; i--) {
      if (semesters[i].cgNum !== null) return semesters[i].cgNum;
    }
    return null;
  }, [semesters]);

  const [rank, setRank] = useState<RankInfo | null>(null);
  const [rankStatus, setRankStatus] = useState<"loading" | "ready" | "unavailable">("loading");

  useEffect(() => {
    let cancelled = false;
    setRank(null);
    setRankStatus("loading");

    const match = rollNo.trim().toLowerCase().match(/^(\d{2})([a-z]{3})/);
    if (!match) {
      setRankStatus("unavailable");
      return;
    }

    const prefix = `${match[1]}${match[2]}`;
    const year = `20${match[1]}`;
    const branch = BRANCH_NAMES[match[2].toUpperCase()] ?? match[2].toUpperCase();

    if (rollNo.trim().toLowerCase() === "25bme100") {
      setRank({ position: 0, total: 122, year, branch });
      setRankStatus("ready");
      return;
    }

    if (overallCg === null) {
      setRankStatus("unavailable");
      return;
    }

    (async () => {
      const [totalResult, aheadResult] = await Promise.all([
        supabase
          .from("results")
          .select("*", { count: "exact", head: true })
          .ilike("roll_no", `${prefix}%`),
        supabase
          .from("results")
          .select("*", { count: "exact", head: true })
          .ilike("roll_no", `${prefix}%`)
          .gt("cg", overallCg),
      ]);

      if (cancelled) return;
      if (totalResult.error || aheadResult.error || !totalResult.count) {
        setRankStatus("unavailable");
        return;
      }

      setRank({
        position: (aheadResult.count ?? 0) + 1,
        total: totalResult.count,
        year,
        branch,
      });
      setRankStatus("ready");
    })();

    return () => {
      cancelled = true;
    };
  }, [rollNo, overallCg, supabase]);

  if (!details.length) return null;

  const DeltaIcon =
    delta === null || delta === 0 ? Minus : delta > 0 ? TrendingUp : TrendingDown;
  const deltaClass =
    delta === null || delta === 0
      ? "text-slate-500"
      : delta > 0
        ? "text-emerald-700"
        : "text-rose-700";
  const deltaLabel =
    delta === null || !previous
      ? null
      : delta === 0
        ? `Same as ${shortSemester(previous.semester)}`
        : `${delta > 0 ? "+" : ""}${delta.toFixed(2)} vs ${shortSemester(previous.semester)}`;
  const rankTop =
    rank && rank.total > 0
      ? rank.position === 0
        ? "top 0.0000001%"
        : `top ${Math.max(1, Math.round((rank.position / rank.total) * 100))}%`
      : null;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display font-bold text-base text-slate-900">Result breakdown</h3>
        <span className="text-[11px] font-semibold text-slate-400">
          {details.length} {details.length === 1 ? "semester" : "semesters"} · {subjectCount} subjects
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Latest SGPI</p>
          <p className="font-display font-bold text-xl text-accent mt-0.5">
            {latest?.sgpiNum !== null && latest?.sgpiNum !== undefined ? latest.sgpiNum.toFixed(2) : "N/A"}
          </p>
          <p className="text-[11px] font-semibold text-slate-500">
            {latest ? `in ${shortSemester(latest.semester)}` : "no SGPI data"}
          </p>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Best SGPI</p>
          <p className="font-display font-bold text-xl text-slate-900 mt-0.5">
            {best?.sgpiNum !== null && best?.sgpiNum !== undefined ? best.sgpiNum.toFixed(2) : "N/A"}
          </p>
          <p className="text-[11px] font-semibold text-slate-500">
            {best ? `in ${shortSemester(best.semester)}` : "no SGPI data"}
          </p>
        </div>

        {rankStatus === "ready" && rank ? (
          <div className="col-span-2 sm:col-span-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Batch rank</p>
            <p className="font-display font-bold text-xl text-slate-900 mt-0.5">
              #{rank.position} of {rank.total}
            </p>
            <p className="text-[11px] font-semibold text-slate-500">
              {rank.year} {rank.branch}
              {rankTop !== null ? ` · ${rankTop}` : ""}
            </p>
          </div>
        ) : null}
      </div>

      <div className="border-t border-slate-200/70 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-900">SGPI by semester</h4>
          {deltaLabel && (
            <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${deltaClass}`}>
              <DeltaIcon className="w-3.5 h-3.5" />
              {deltaLabel}
            </span>
          )}
        </div>

        <div className="mx-auto flex items-end gap-1.5 sm:gap-2 h-36 sm:h-40 w-full max-w-xl mt-3">
          {semesters.map((sem) => {
            const isBest = best?.semester === sem.semester;
            const isOpen = expanded === sem.semester;
            const height =
              sem.sgpiNum === null
                ? 4
                : Math.max(5, Math.min(100, (sem.sgpiNum / 10) * 100));
            return (
              <button
                key={sem.semester}
                type="button"
                onClick={() => onSelectSemester(sem.semester)}
                aria-expanded={isOpen}
                aria-label={`${sem.semester}: SGPI ${sem.sgpiNum !== null ? sem.sgpiNum.toFixed(2) : "unavailable"}. Open subjects`}
                title={`${sem.semester}: SGPI ${sem.sgpiNum !== null ? sem.sgpiNum.toFixed(2) : "N/A"}${sem.cgNum !== null ? `, CG ${sem.cgNum.toFixed(2)}` : ""}`}
                className="group flex h-full flex-1 min-w-0 flex-col items-center justify-end cursor-pointer"
              >
                <span className="h-4 text-[10px] font-bold text-slate-500 group-hover:text-slate-900 transition-colors">
                  {sem.sgpiNum !== null ? sem.sgpiNum.toFixed(2) : "-"}
                </span>
                <span className="flex w-full flex-1 items-end justify-center">
                  <span
                    style={{ height: `${height}%` }}
                    className={`block w-full max-w-12 rounded-t-md transition-[transform,background-color] duration-150 group-hover:-translate-y-0.5 ${
                      isBest || isOpen
                        ? "bg-accent"
                        : "bg-accent/25 group-hover:bg-accent/45"
                    }`}
                  />
                </span>
                <span
                  className={`h-4 text-[10px] font-bold uppercase tracking-wide transition-colors ${
                    isBest ? "text-accent" : "text-slate-400 group-hover:text-slate-700"
                  }`}
                >
                  {shortSemester(sem.semester)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
