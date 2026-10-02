"use client";

import { useState, useMemo } from "react";
import { Users, Search, ChevronDown, ChevronUp } from "lucide-react";
import seatsData from "@/data/college/seats.json";

type SeatRow = {
  program: string;
  branch: string;
  hs_neutral: number;
  hs_female: number;
  os_neutral: number;
  os_female: number;
  total: number;
};

const INITIAL_LIMIT = 6;

export default function SeatMatrixSection() {
  const [programFilter, setProgramFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showAll, setShowAll] = useState<boolean>(false);

  const filteredSeats = useMemo(() => {
    return (seatsData as SeatRow[]).filter((row) => {
      const matchProgram =
        programFilter === "All" || row.program.toLowerCase().includes(programFilter.toLowerCase());
      const matchSearch =
        searchQuery.trim() === "" ||
        row.branch.toLowerCase().includes(searchQuery.toLowerCase()) ||
        row.program.toLowerCase().includes(searchQuery.toLowerCase());
      return matchProgram && matchSearch;
    });
  }, [programFilter, searchQuery]);

  const displaySeats = useMemo(() => {
    if (showAll || filteredSeats.length <= INITIAL_LIMIT) {
      return filteredSeats;
    }
    return filteredSeats.slice(0, INITIAL_LIMIT);
  }, [filteredSeats, showAll]);

  const totalSeats = useMemo(() => {
    return filteredSeats.reduce((acc, row) => acc + row.total, 0);
  }, [filteredSeats]);

  return (
    <section id="seat-matrix" className="scroll-mt-24 space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-1">
            <Users className="w-3 h-3" />
            JoSAA Seat Intake
          </div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 tracking-tight">
            Branch-Wise Seat Matrix
          </h2>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Total Intake: <strong className="text-slate-900 font-bold">{totalSeats}</strong> seats
        </div>
      </div>

      <div className="card rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs">
        {/* Controls */}
        <div className="p-2.5 bg-slate-50/80 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto hide-scrollbar" role="tablist" aria-label="Seat matrix program filters">
            {["All", "B.Tech", "Dual Degree", "B.Arch"].map((p) => (
              <button
                key={p}
                role="tab"
                aria-selected={programFilter === p}
                aria-label={`Filter seats by ${p === "All" ? "all programs" : p}`}
                onClick={() => {
                  setProgramFilter(p);
                  setShowAll(false);
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                  programFilter === p
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {p === "All" ? "All Programs" : p}
              </button>
            ))}
          </div>

          <div className="relative min-w-[160px] sm:w-52">
            <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search branch..."
              aria-label="Search seat matrix by branch"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowAll(false);
              }}
              className="w-full pl-7 pr-2.5 py-1 text-xs bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-accent"
            />
          </div>
        </div>

        {/* Mobile View: Clean Card/Row */}
        <div className="md:hidden divide-y divide-slate-100">
          {displaySeats.map((row, idx) => (
            <div key={`m-s-${idx}`} className="p-3 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-xs font-semibold text-slate-900 truncate">
                    {row.branch}
                  </span>
                  <span className="px-1 py-0.2 text-[9px] font-semibold rounded-sm bg-slate-100 text-slate-500 uppercase tracking-wider shrink-0">
                    {row.program.includes("Dual") ? "Dual" : row.program.includes("Arch") ? "Arch" : "B.Tech"}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 flex items-center gap-2">
                  <span>
                    HS: <strong className="text-emerald-700">{row.hs_neutral + row.hs_female}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    OS: <strong className="text-blue-700">{row.os_neutral + row.os_female}</strong>
                  </span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] text-slate-400 block">Total</span>
                <span className="font-mono font-bold text-sm text-slate-900">{row.total}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop View: Full Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
              <tr>
                <th scope="col" className="py-2.5 px-3 sm:px-4">Branch & Program</th>
                <th scope="col" className="py-2.5 px-3 text-center">Home State (HS)</th>
                <th scope="col" className="py-2.5 px-3 text-center">Other State (OS)</th>
                <th scope="col" className="py-2.5 px-3 sm:px-4 text-right">Total Intake</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {displaySeats.map((row, idx) => (
                <tr key={`d-s-${idx}`} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 px-3 sm:px-4">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-900">{row.branch}</span>
                      <span className="px-1.5 py-0.2 text-[10px] font-semibold rounded-sm bg-slate-100 text-slate-500 uppercase tracking-wider shrink-0">
                        {row.program}
                      </span>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 text-center">
                    <div className="inline-flex items-center gap-1 text-xs">
                      <span className="font-semibold text-emerald-700">{row.hs_neutral}</span>
                      <span className="text-slate-400">GN</span>
                      <span className="text-slate-300">/</span>
                      <span className="font-semibold text-rose-600">{row.hs_female}</span>
                      <span className="text-slate-400">F</span>
                      <span className="text-slate-500 font-medium ml-1">
                        ({row.hs_neutral + row.hs_female})
                      </span>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 text-center">
                    <div className="inline-flex items-center gap-1 text-xs">
                      <span className="font-semibold text-blue-700">{row.os_neutral}</span>
                      <span className="text-slate-400">GN</span>
                      <span className="text-slate-300">/</span>
                      <span className="font-semibold text-rose-600">{row.os_female}</span>
                      <span className="text-slate-400">F</span>
                      <span className="text-slate-500 font-medium ml-1">
                        ({row.os_neutral + row.os_female})
                      </span>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 sm:px-4 text-right font-bold text-slate-900">
                    {row.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Expand / Show More */}
        {filteredSeats.length > INITIAL_LIMIT && (
          <div className="p-2.5 bg-slate-50/90 border-t border-slate-200 text-center">
            <button
              onClick={() => setShowAll(!showAll)}
              className="inline-flex items-center gap-1 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-lg shadow-2xs hover:bg-slate-50 transition-colors"
            >
              {showAll ? (
                <>
                  <span>Show fewer branches</span>
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>
                    Show all {filteredSeats.length} branches ({filteredSeats.length - INITIAL_LIMIT} more)
                  </span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
