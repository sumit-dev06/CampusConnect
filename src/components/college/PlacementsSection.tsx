"use client";

import { useState, useMemo } from "react";
import {
  TrendingUp,
  Search,
  ArrowUpDown,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import rawPlacements from "@/data/college/placements.json";
import { TOP_RECRUITERS } from "@/data/college/general";

type PlacementRow = {
  program: string;
  branch: string;
  placed_pct: string;
  median_ctc: string;
  highest_ctc: string;
  average_ctc: string;
};

type SortField = "branch" | "placed_pct" | "average_ctc" | "median_ctc" | "highest_ctc";

const INITIAL_LIMIT = 7;

export default function PlacementsSection() {
  const [selectedYear, setSelectedYear] = useState<string>("2024");
  const [programFilter, setProgramFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortField, setSortField] = useState<SortField>("branch");
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [showAll, setShowAll] = useState<boolean>(false);

  const availableYears = Object.keys(rawPlacements).sort((a, b) => Number(b) - Number(a));

  const currentYearData = useMemo(() => {
    return (rawPlacements as Record<string, PlacementRow[]>)[selectedYear] || [];
  }, [selectedYear]);

  const allFilteredData = useMemo(() => {
    let list = currentYearData.filter((row) => {
      const matchesProgram =
        programFilter === "All" || row.program.toLowerCase().includes(programFilter.toLowerCase());
      const matchesSearch =
        searchQuery.trim() === "" ||
        row.branch.toLowerCase().includes(searchQuery.toLowerCase()) ||
        row.program.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesProgram && matchesSearch;
    });

    list = [...list].sort((a, b) => {
      let valA: string | number = a[sortField];
      let valB: string | number = b[sortField];

      if (sortField === "placed_pct") {
        valA = parseFloat(String(valA).replace("%", "")) || 0;
        valB = parseFloat(String(valB).replace("%", "")) || 0;
      } else if (sortField !== "branch") {
        valA = parseFloat(String(valA)) || 0;
        valB = parseFloat(String(valB)) || 0;
      }

      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });

    return list;
  }, [currentYearData, programFilter, searchQuery, sortField, sortAsc]);

  const displayRows = useMemo(() => {
    if (showAll || allFilteredData.length <= INITIAL_LIMIT) {
      return allFilteredData;
    }
    return allFilteredData.slice(0, INITIAL_LIMIT);
  }, [allFilteredData, showAll]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const btechOverall = currentYearData.find((r) =>
    r.branch.toLowerCase().includes("overall (b.tech")
  );

  return (
    <section id="placements" className="scroll-mt-24 space-y-3.5">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold mb-1">
            <TrendingUp className="w-3 h-3" />
            Branch-Wise Placement Records
          </div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 tracking-tight">
            NIT Hamirpur Placements
          </h2>
        </div>

        {/* Year Selector */}
        <div className="flex items-center p-1 bg-slate-100 rounded-xl shrink-0 overflow-x-auto self-start sm:self-auto" role="tablist" aria-label="Placement record years">
          {availableYears.map((yr) => (
            <button
              key={yr}
              role="tab"
              aria-selected={selectedYear === yr}
              aria-label={`Placement year ${yr}`}
              onClick={() => {
                setSelectedYear(yr);
                setShowAll(false);
              }}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                selectedYear === yr
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {yr}
            </button>
          ))}
        </div>
      </div>

      {/* Compact KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="card rounded-2xl p-3 sm:p-3.5">
          <span className="text-[10px] font-semibold text-slate-400 block uppercase">Highest Package</span>
          <p className="font-display font-bold text-base sm:text-lg text-slate-900 mt-0.5">
            {selectedYear === "2023" ? "₹1.73 Cr" : selectedYear === "2022" ? "₹1.12 Cr" : "₹58.00 LPA"}
          </p>
          <span className="text-[10px] text-slate-400 block">
            {selectedYear === "2023" || selectedYear === "2022" ? "Int. offer (Domestic ₹52 LPA)" : "Domestic CTC"}
          </span>
        </div>

        <div className="card rounded-2xl p-3 sm:p-3.5">
          <span className="text-[10px] font-semibold text-slate-400 block uppercase">B.Tech Placed</span>
          <p className="font-display font-bold text-base sm:text-lg text-slate-900 mt-0.5">
            {btechOverall ? btechOverall.placed_pct : "80.20%"}
          </p>
          <span className="text-[10px] text-slate-400 block">4-Year B.Tech</span>
        </div>

        <div className="card rounded-2xl p-3 sm:p-3.5">
          <span className="text-[10px] font-semibold text-slate-400 block uppercase">B.Tech Avg CTC</span>
          <p className="font-display font-bold text-base sm:text-lg text-slate-900 mt-0.5">
            {btechOverall && btechOverall.average_ctc !== "--"
              ? `₹${btechOverall.average_ctc} LPA`
              : selectedYear === "2024"
              ? "₹10.05 LPA"
              : "--"}
          </p>
          <span className="text-[10px] text-slate-400 block">All branches</span>
        </div>

        <div className="card rounded-2xl p-3 sm:p-3.5">
          <span className="text-[10px] font-semibold text-slate-400 block uppercase">CSE Avg CTC</span>
          <p className="font-display font-bold text-base sm:text-lg text-slate-900 mt-0.5">
            {selectedYear === "2024"
              ? "₹17.62 LPA"
              : selectedYear === "2023"
              ? "₹17.06 LPA"
              : "₹20.00 LPA"}
          </p>
          <span className="text-[10px] text-slate-400 block">Dual Degree ECE ₹18.41 LPA</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-1 overflow-x-auto hide-scrollbar" role="tablist" aria-label="Placement programs">
          {["All", "B.Tech", "Dual Degree", "B.Arch"].map((prog) => (
            <button
              key={prog}
              role="tab"
              aria-selected={programFilter === prog}
              aria-label={`Filter by ${prog === "All" ? "all programs" : prog}`}
              onClick={() => {
                setProgramFilter(prog);
                setShowAll(false);
              }}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                programFilter === prog
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {prog === "All" ? "All Programs" : prog}
            </button>
          ))}
        </div>

        <div className="relative min-w-[180px] sm:w-56">
          <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search branch..."
            aria-label="Search branch placement records"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowAll(false);
            }}
            className="w-full pl-7 pr-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-accent"
          />
        </div>
      </div>

      {/* Placement List Container: Mobile Cards + Desktop Table */}
      <div className="card rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs">
        {allFilteredData.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No matching placement records found.
          </div>
        ) : (
          <>
            {/* Mobile View: Clean Row Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {displayRows.map((row, idx) => {
                const isOverall = row.branch.toLowerCase().includes("overall");
                const pctNum = parseFloat(row.placed_pct) || 0;

                return (
                  <div
                    key={`m-p-${row.program}-${row.branch}-${idx}`}
                    className={`p-3 flex items-center justify-between gap-3 ${
                      isOverall ? "bg-slate-50 font-bold" : ""
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className={`text-xs truncate ${isOverall ? "text-accent" : "text-slate-900"}`}>
                          {row.branch}
                        </span>
                        <span className="px-1 py-0.2 text-[9px] font-semibold rounded-sm bg-slate-100 text-slate-500 uppercase tracking-wider shrink-0">
                          {row.program.includes("Dual")
                            ? "Dual"
                            : row.program.includes("Arch")
                            ? "Arch"
                            : "B.Tech"}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2">
                        <span>
                          Avg: <strong className="text-slate-800 font-semibold">{row.average_ctc !== "--" ? `₹${row.average_ctc}` : "--"}</strong>
                        </span>
                        <span>•</span>
                        <span>Med: {row.median_ctc !== "--" ? `₹${row.median_ctc}` : "--"}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`text-xs font-bold block ${
                          pctNum >= 80
                            ? "text-emerald-700"
                            : pctNum >= 60
                            ? "text-slate-900"
                            : "text-amber-700"
                        }`}
                      >
                        {row.placed_pct}
                      </span>
                      <span className="text-[10px] text-slate-400 block">
                        Max {row.highest_ctc !== "--" ? `₹${row.highest_ctc}` : "--"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop View: Full Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  <tr>
                    <th
                      scope="col"
                      onClick={() => handleSort("branch")}
                      aria-label="Sort by branch"
                      className="py-2.5 px-3 sm:px-4 cursor-pointer hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center gap-1">
                        <span>Branch</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSort("placed_pct")}
                      aria-label="Sort by placement percentage"
                      className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 transition-colors text-right"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Placed %</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSort("average_ctc")}
                      aria-label="Sort by average package"
                      className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 transition-colors text-right"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Avg (LPA)</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSort("median_ctc")}
                      aria-label="Sort by median package"
                      className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 transition-colors text-right"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Median (LPA)</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSort("highest_ctc")}
                      aria-label="Sort by highest package"
                      className="py-2.5 px-3 sm:px-4 cursor-pointer hover:bg-slate-100 transition-colors text-right"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Max (LPA)</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {displayRows.map((row, idx) => {
                    const isOverall = row.branch.toLowerCase().includes("overall");
                    const pctNum = parseFloat(row.placed_pct) || 0;

                    return (
                      <tr
                        key={`d-p-${row.program}-${row.branch}-${idx}`}
                        className={`hover:bg-slate-50/70 transition-colors ${
                          isOverall ? "bg-slate-50/80 font-bold text-slate-900" : ""
                        }`}
                      >
                        <td className="py-2.5 px-3 sm:px-4">
                          <div className="flex items-center gap-1.5">
                            <span className={isOverall ? "text-accent" : "text-slate-900"}>
                              {row.branch}
                            </span>
                            <span
                              className={`inline-block px-1.5 py-0.2 text-[10px] font-semibold rounded-sm uppercase tracking-wider shrink-0 ${
                                row.program.includes("Dual")
                                  ? "bg-purple-50 text-purple-700"
                                  : row.program.includes("Arch")
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {row.program}
                            </span>
                          </div>
                        </td>

                        <td className="py-2.5 px-3 text-right">
                          <span
                            className={`font-semibold ${
                              pctNum >= 80
                                ? "text-emerald-700"
                                : pctNum >= 60
                                ? "text-slate-900"
                                : "text-amber-700"
                            }`}
                          >
                            {row.placed_pct}
                          </span>
                        </td>

                        <td className="py-2.5 px-3 text-right font-semibold text-slate-900">
                          {row.average_ctc !== "--" ? `₹${row.average_ctc}` : "--"}
                        </td>

                        <td className="py-2.5 px-3 text-right text-slate-600">
                          {row.median_ctc !== "--" ? `₹${row.median_ctc}` : "--"}
                        </td>

                        <td className="py-2.5 px-3 sm:px-4 text-right font-bold text-emerald-700">
                          {row.highest_ctc !== "--" ? `₹${row.highest_ctc}` : "--"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Expand / Show More Button */}
            {allFilteredData.length > INITIAL_LIMIT && (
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
                        Show all {allFilteredData.length} branches ({allFilteredData.length - INITIAL_LIMIT} more)
                      </span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Compact Recruiters Row */}
      <div className="card rounded-2xl p-3 sm:p-4 border border-slate-200/80">
        <div className="flex items-center gap-1.5 mb-2">
          <Building2 className="w-3.5 h-3.5 text-accent" />
          <h3 className="font-semibold text-xs text-slate-900">
            Recruiting Companies at NIT Hamirpur
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TOP_RECRUITERS.map((company) => (
            <span
              key={company}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
            >
              <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
              {company}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
