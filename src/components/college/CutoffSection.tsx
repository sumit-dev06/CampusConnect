"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  SlidersHorizontal,
  Search,
  ArrowUpDown,
  Info,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";

export type CutoffTuple = string[]; // [quota, branch, open, close, program]

export interface CutoffDataset {
  [category: string]: {
    [gender: string]: {
      [round: string]: CutoffTuple[];
    };
  };
}

const CATEGORIES = [
  { id: "General", label: "General" },
  { id: "EWS", label: "EWS" },
  { id: "OBC-NCL", label: "OBC-NCL" },
  { id: "SC", label: "SC" },
  { id: "ST", label: "ST" },
  { id: "General-PwD", label: "General-PwD" },
  { id: "EWS-PwD", label: "EWS-PwD" },
  { id: "OBC-NCL-PwD", label: "OBC-PwD" },
  { id: "SC-PwD", label: "SC-PwD" },
  { id: "ST-PwD", label: "ST-PwD" },
];

const INITIAL_LIMIT = 8;

interface CutoffSectionProps {
  initialData?: CutoffDataset;
}

export default function CutoffSection({ initialData }: CutoffSectionProps) {
  const [year, setYear] = useState<"2026" | "2025" | "2024">("2026");
  const [category, setCategory] = useState<string>("General");
  const [gender, setGender] = useState<string>("All");
  const [round, setRound] = useState<string>("Round 1");
  const [quotaFilter, setQuotaFilter] = useState<string>("All");
  const [programFilter, setProgramFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortField, setSortField] = useState<"branch" | "quota" | "open" | "close">("close");
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [showAll, setShowAll] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [datasetMap, setDatasetMap] = useState<Record<string, CutoffDataset | undefined>>(() => {
    return initialData ? { "2026": initialData } : {};
  });

  // Quietly prefetch full 2026 dataset during idle time so non-general categories load instantly
  useEffect(() => {
    if (typeof window === "undefined") return;
    const timer = setTimeout(() => {
      if (!datasetMap["2026"] || Object.keys(datasetMap["2026"]).length <= 1) {
        import("@/data/college/cutoff-2026.json").then((mod) => {
          setDatasetMap((prev) => ({
            ...prev,
            "2026": mod.default as unknown as CutoffDataset,
          }));
        });
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [datasetMap]);

  // Dynamically load historical year (2025/2024) or non-General categories on demand
  useEffect(() => {
    if (datasetMap[year]?.[category]) return;

    let cancelled = false;
    setIsLoading(true);

    const loadData = async () => {
      try {
        let loaded: CutoffDataset;
        if (year === "2026") {
          const mod = await import("@/data/college/cutoff-2026.json");
          loaded = mod.default as unknown as CutoffDataset;
        } else if (year === "2025") {
          const mod = await import("@/data/college/cutoff-2025.json");
          loaded = mod.default as unknown as CutoffDataset;
        } else {
          const mod = await import("@/data/college/cutoff-2024.json");
          loaded = mod.default as unknown as CutoffDataset;
        }
        if (!cancelled) {
          setDatasetMap((prev) => ({ ...prev, [year]: loaded }));
        }
      } catch (err) {
        console.error("Failed to load cutoff dataset:", err);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [year, category, datasetMap]);

  const catData = useMemo(() => {
    return datasetMap[year]?.[category] || {};
  }, [datasetMap, year, category]);

  const availableRounds = useMemo(() => {
    const roundsSet = new Set<string>();
    Object.values(catData).forEach((genderGroup) => {
      Object.keys(genderGroup).forEach((r) => roundsSet.add(r));
    });
    return Array.from(roundsSet);
  }, [catData]);

  const activeRound = availableRounds.includes(round) ? round : availableRounds[0] || "Round 1";

  const allFilteredRows = useMemo(() => {
    const rows: {
      quota: string;
      branch: string;
      open: string;
      close: string;
      program: string;
      gender: string;
    }[] = [];

    const gendersToInclude =
      gender === "All"
        ? ["Gender Neutral", "Female Only"]
        : [gender === "Gender Neutral" ? "Gender Neutral" : "Female Only"];

    gendersToInclude.forEach((g) => {
      const roundRows = catData[g]?.[activeRound] || [];
      roundRows.forEach((r) => {
        rows.push({
          quota: r[0],
          branch: r[1],
          open: r[2],
          close: r[3],
          program: r[4] || "B.Tech",
          gender: g,
        });
      });
    });

    let filtered = rows.filter((item) => {
      const matchQuota = quotaFilter === "All" || item.quota === quotaFilter;
      const matchProgram =
        programFilter === "All" ||
        item.program.toLowerCase().includes(programFilter.toLowerCase());
      const matchSearch =
        searchQuery.trim() === "" ||
        item.branch.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.program.toLowerCase().includes(searchQuery.toLowerCase());
      return matchQuota && matchProgram && matchSearch;
    });

    filtered = [...filtered].sort((a, b) => {
      if (sortField === "open" || sortField === "close") {
        const valA = parseInt(a[sortField].replace(/[^0-9]/g, ""), 10) || (sortAsc ? 9999999 : 0);
        const valB = parseInt(b[sortField].replace(/[^0-9]/g, ""), 10) || (sortAsc ? 9999999 : 0);
        return sortAsc ? valA - valB : valB - valA;
      }
      const valA = a[sortField].toLowerCase();
      const valB = b[sortField].toLowerCase();
      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [catData, activeRound, gender, quotaFilter, programFilter, searchQuery, sortField, sortAsc]);

  const displayRows = useMemo(() => {
    if (showAll || allFilteredRows.length <= INITIAL_LIMIT) {
      return allFilteredRows;
    }
    return allFilteredRows.slice(0, INITIAL_LIMIT);
  }, [allFilteredRows, showAll]);

  const handleSort = (field: "branch" | "quota" | "open" | "close") => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <section id="cutoff" className="scroll-mt-24 space-y-3.5">
      {/* Header with Year Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent-soft text-accent text-xs font-semibold mb-1">
            <SlidersHorizontal className="w-3 h-3" />
            JoSAA & CSAB Closing Ranks
          </div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 tracking-tight">
            NIT Hamirpur Cutoff Ranks
          </h2>
        </div>

        {/* Year Pills */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          {isLoading && (
            <div className="flex items-center gap-1 text-[11px] text-accent font-medium px-2 py-0.5 rounded-md bg-accent-soft">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Loading...</span>
            </div>
          )}
          <div className="flex items-center p-1 bg-slate-100 rounded-xl w-fit" role="tablist" aria-label="Cutoff Year">
            {(["2026", "2025", "2024"] as const).map((yr) => (
              <button
                key={yr}
                role="tab"
                aria-selected={year === yr}
                aria-label={`Year ${yr} cutoff ranks`}
                onClick={() => {
                  setYear(yr);
                  setShowAll(false);
                }}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                  year === yr
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {yr}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Card */}
      <div className="card rounded-2xl p-3 sm:p-4 space-y-3 border border-slate-200/80 shadow-xs">
        {/* Category: Mobile Native Select + Desktop Scrollable Pills */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Category
            </span>
          </div>

          {/* Mobile Select */}
          <div className="sm:hidden">
            <select
              value={category}
              aria-label="Filter cutoff by reservation category"
              onChange={(e) => {
                setCategory(e.target.value);
                setShowAll(false);
              }}
              className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-accent/20 focus:border-accent"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label} Category
                </option>
              ))}
            </select>
          </div>

          {/* Desktop Pills */}
          <div className="hidden sm:flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-0.5" role="tablist" aria-label="Category tabs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                role="tab"
                aria-selected={category === cat.id}
                aria-label={`Select ${cat.label} category`}
                onClick={() => {
                  setCategory(cat.id);
                  setShowAll(false);
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                  category === cat.id
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Round Tabs */}
        <div>
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Round
          </span>
          <div className="flex items-center gap-1 overflow-x-auto hide-scrollbar pb-0.5" role="tablist" aria-label="Counselling rounds">
            {availableRounds.map((r) => (
              <button
                key={r}
                role="tab"
                aria-selected={activeRound === r}
                aria-label={`Select ${r}`}
                onClick={() => {
                  setRound(r);
                  setShowAll(false);
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                  activeRound === r
                    ? "bg-accent text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Compact Filters Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-slate-100">
          <div>
            <label htmlFor="cutoff-quota" className="text-[10px] font-semibold text-slate-500 mb-0.5 block">Quota</label>
            <select
              id="cutoff-quota"
              value={quotaFilter}
              aria-label="Filter cutoff by quota"
              onChange={(e) => {
                setQuotaFilter(e.target.value);
                setShowAll(false);
              }}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-accent"
            >
              <option value="All">All Quotas (HS, OS, AI)</option>
              <option value="HS">Home State (HS)</option>
              <option value="OS">Other State (OS)</option>
              <option value="AI">All India (AI)</option>
            </select>
          </div>

          <div>
            <label htmlFor="cutoff-gender" className="text-[10px] font-semibold text-slate-500 mb-0.5 block">Gender</label>
            <select
              id="cutoff-gender"
              value={gender}
              aria-label="Filter cutoff by gender"
              onChange={(e) => {
                setGender(e.target.value);
                setShowAll(false);
              }}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-accent"
            >
              <option value="All">All Genders</option>
              <option value="Gender Neutral">Gender-Neutral Only</option>
              <option value="Female Only">Female-Only Only</option>
            </select>
          </div>

          <div>
            <label htmlFor="cutoff-course" className="text-[10px] font-semibold text-slate-500 mb-0.5 block">Course</label>
            <select
              id="cutoff-course"
              value={programFilter}
              aria-label="Filter cutoff by degree course"
              onChange={(e) => {
                setProgramFilter(e.target.value);
                setShowAll(false);
              }}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-accent"
            >
              <option value="All">All Courses</option>
              <option value="B.Tech">4-Year B.Tech</option>
              <option value="Dual Degree">5-Year Dual Degree</option>
              <option value="B.Arch">5-Year B.Arch</option>
            </select>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <label htmlFor="cutoff-search" className="text-[10px] font-semibold text-slate-500 mb-0.5 block">Filter Branch</label>
            <div className="relative">
              <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                id="cutoff-search"
                type="text"
                placeholder="e.g. CSE, Civil..."
                aria-label="Filter branches by keyword"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowAll(false);
                }}
                className="w-full pl-7 pr-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Cutoff Data Display: Mobile Rows + Desktop Table */}
      <div className="card rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs">
        {/* Table Subheader */}
        <div className="px-3.5 py-2 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-900">{year}</span>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-slate-700">{category}</span>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-accent">{activeRound}</span>
          </div>
          <span className="text-[11px] text-slate-500">
            {allFilteredRows.length} {allFilteredRows.length === 1 ? "branch" : "branches"}
          </span>
        </div>

        {allFilteredRows.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No cutoff records found for the selected filters.
          </div>
        ) : (
          <>
            {/* Mobile View: Clean Card/Row List (no horizontal scroll needed) */}
            <div className="md:hidden divide-y divide-slate-100">
              {displayRows.map((row, idx) => {
                const isCSE = row.branch.toLowerCase().includes("computer science");
                return (
                  <div
                    key={`m-${row.quota}-${row.branch}-${row.gender}-${idx}`}
                    className={`p-3 flex items-center justify-between gap-3 ${
                      isCSE ? "bg-indigo-50/20" : ""
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-bold rounded-sm shrink-0 ${
                            row.quota === "HS"
                              ? "bg-emerald-50 text-emerald-700"
                              : row.quota === "OS"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-purple-50 text-purple-700"
                          }`}
                        >
                          {row.quota}
                        </span>
                        <span
                          className={`text-xs font-semibold truncate ${
                            isCSE ? "text-accent" : "text-slate-900"
                          }`}
                        >
                          {row.branch}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <span className="text-slate-600">{row.program}</span>
                        <span>•</span>
                        <span
                          className={
                            row.gender === "Female Only"
                              ? "text-rose-600 font-semibold"
                              : "text-slate-500"
                          }
                        >
                          {row.gender === "Female Only" ? "Female" : "Neutral"}
                        </span>
                        {row.open !== "--" && (
                          <>
                            <span>•</span>
                            <span>Open: {row.open}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-slate-400 block font-medium">Closing</span>
                      <span className="font-mono font-bold text-sm text-slate-900 block leading-tight">
                        {row.close}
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
                      onClick={() => handleSort("quota")}
                      aria-label="Sort by quota"
                      className="py-2.5 px-3 sm:px-4 cursor-pointer hover:bg-slate-100 transition-colors w-20"
                    >
                      <div className="flex items-center gap-1">
                        <span>Quota</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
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
                    <th scope="col" className="py-2.5 px-3 text-slate-500">Gender</th>
                    <th
                      scope="col"
                      onClick={() => handleSort("open")}
                      aria-label="Sort by opening rank"
                      className="py-2.5 px-3 cursor-pointer hover:bg-slate-100 transition-colors text-right w-28"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Opening</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSort("close")}
                      aria-label="Sort by closing rank"
                      className="py-2.5 px-3 sm:px-4 cursor-pointer hover:bg-slate-100 transition-colors text-right w-28"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Closing</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {displayRows.map((row, idx) => {
                    const isCSE = row.branch.toLowerCase().includes("computer science");
                    return (
                      <tr
                        key={`d-${row.quota}-${row.branch}-${row.gender}-${idx}`}
                        className={`hover:bg-slate-50/70 transition-colors ${
                          isCSE ? "bg-indigo-50/20" : ""
                        }`}
                      >
                        <td className="py-2 px-3 sm:px-4">
                          <span
                            className={`inline-block px-2 py-0.5 text-[11px] font-bold rounded-md ${
                              row.quota === "HS"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                : row.quota === "OS"
                                ? "bg-blue-50 text-blue-700 border border-blue-200/60"
                                : "bg-purple-50 text-purple-700 border border-purple-200/60"
                            }`}
                          >
                            {row.quota}
                          </span>
                        </td>

                        <td className="py-2 px-3 sm:px-4">
                          <div className="flex items-center gap-1.5">
                            <span className={`font-semibold ${isCSE ? "text-accent" : "text-slate-900"}`}>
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

                        <td className="py-2 px-3 text-xs text-slate-500">
                          <span
                            className={
                              row.gender === "Female Only"
                                ? "text-rose-700 font-semibold"
                                : "text-slate-600"
                            }
                          >
                            {row.gender}
                          </span>
                        </td>

                        <td className="py-2 px-3 text-right font-mono text-xs text-slate-500">
                          {row.open}
                        </td>

                        <td className="py-2 px-3 sm:px-4 text-right font-mono text-xs sm:text-sm font-bold text-slate-900">
                          {row.close}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Expand / Show More Button when list is long */}
            {allFilteredRows.length > INITIAL_LIMIT && (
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
                        Show all {allFilteredRows.length} branches ({allFilteredRows.length - INITIAL_LIMIT} more)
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

      {/* Compact Footnote */}
      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-500 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-[11px] sm:text-xs">
            HS = Home State (50% HP quota), OS = Other State (50% All India quota). CSAB ranks are CRL.
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0 font-medium text-[11px]">
          <Link href="/cutoff" className="text-accent hover:underline inline-flex items-center gap-1">
            <span>Cutoff Guide</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <Link href="/results" className="text-slate-700 hover:underline inline-flex items-center gap-1">
            <span>Semester Results</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </section>
  );
}
