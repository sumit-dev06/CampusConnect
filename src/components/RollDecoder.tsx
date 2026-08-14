"use client";

import { useCallback, useEffect, useState } from "react";
import { Hash, AlertCircle, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import GmailLink from "./GmailLink";

const DUAL_DEGREE = new Set(["DEC", "DCS"]);

type RdRow = {
  yearLabel: string;
  roll: string;
  isFinal: boolean;
  name: string | null;
  loaded: boolean;
};

export default function RollDecoder({
  initialRoll,
  onSelect,
}: {
  initialRoll?: string;
  onSelect: (roll: string) => void;
}) {
  const supabase = createClient();
  const [query, setQuery] = useState(() => initialRoll ?? "");
  const [rows, setRows] = useState<RdRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const decode = useCallback(async (raw: string) => {
    const m = raw.trim().toUpperCase().match(/^(\d{2})([A-Z]{2,3})(\d{1,4})$/);
    if (!m) {
      setError("Enter a valid roll number, e.g. 26BEC100.");
      setRows(null);
      return;
    }
    setError(null);
    const batch = Number(m[1]);
    const branch = m[2];
    const num = m[3];
    const totalYears = DUAL_DEGREE.has(branch) ? 5 : 4;
    const made: RdRow[] = [];
    for (let k = 1; k <= totalYears; k++) {
      const yearPrefix = String(batch - (k - 1)).padStart(2, "0");
      const ordinal = k === 1 ? "1st" : k === 2 ? "2nd" : k === 3 ? "3rd" : "Final";
      made.push({
        yearLabel: k === totalYears ? `Final year (${k}th)` : `${ordinal} year`,
        roll: `${yearPrefix}${branch}${num}`,
        isFinal: k === totalYears,
        name: null,
        loaded: false,
      });
    }
    setRows(made);

    const rolls = made.map((r) => r.roll.toLowerCase());
    const { data } = await supabase
      .from("results")
      .select("roll_no, student_name")
      .in("roll_no", rolls);
    const names = new Map((data ?? []).map((r) => [r.roll_no, r.student_name]));
    setRows((prev) => (prev ? prev.map((r) => ({
        ...r,
        name: names.get(r.roll.toLowerCase()) ?? null,
        loaded: true,
      })) : prev));
  }, [supabase]);

  useEffect(() => {
    if (!initialRoll) return;
    const t = setTimeout(() => void decode(initialRoll), 0);
    return () => clearTimeout(t);
  }, [initialRoll, decode]);

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-lg text-slate-900">RD · Roll Direct</h3>
          <p className="text-sm text-slate-500 font-medium mt-0.5">
            Your roll number across every year of study. Tap a year to open that result.
          </p>
        </div>
        <span className="hidden sm:inline-flex w-11 h-11 rounded-2xl bg-accent-soft text-accent items-center justify-center shrink-0">
          <Hash className="w-5 h-5" />
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && void decode(query)}
          placeholder="e.g. 26bec100"
          className="input uppercase font-bold tracking-wide flex-1"
          aria-label="Roll number to trace"
        />
        <button type="button" onClick={() => void decode(query)} className="btn btn-accent px-6 py-3">
          Trace
        </button>
      </div>

      {error && (
        <p className="mt-3 text-sm font-semibold text-red-600 flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </p>
      )}

      {rows && (
        <div className="mt-5 space-y-2">
          {rows.map((r) => {
            const clickable = r.loaded && r.name;
            return (
              <div
                key={r.roll}
                className={`flex items-stretch rounded-xl border transition ${
                  clickable
                    ? "border-slate-200 bg-white hover:border-accent hover:shadow-sm"
                    : "border-slate-100 bg-slate-50"
                }`}
              >
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && onSelect(r.roll)}
                  className={`flex-1 min-w-0 flex items-center gap-3 p-4 text-left ${
                    clickable ? "cursor-pointer" : "cursor-default"
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                      r.isFinal ? "bg-accent-soft text-accent" : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    <User className="w-4 h-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono font-bold text-slate-900 tracking-wide text-sm">
                      {r.roll}
                    </span>
                    <span className="block text-xs font-semibold text-slate-400">{r.yearLabel}</span>
                  </span>
                  <span className="text-sm font-bold text-slate-700 truncate">
                    {r.loaded
                      ? r.name ?? "Not on portal"
                      : "Loading..."}
                  </span>
                </button>
                <div className="flex items-center pl-3 pr-4 border-l border-slate-100">
                  <GmailLink rollNo={r.roll} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
