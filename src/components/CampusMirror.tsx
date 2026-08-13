"use client";

import { useState } from "react";
import {
  Megaphone,
  BookOpen,
  FileCheck,
  Library,
  CalendarClock,
  FileText,
  ExternalLink,
  RefreshCw,
  Search,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export type CampusNoticeRow = {
  id: string;
  category: string;
  title: string;
  source_url: string;
  file_url: string | null;
  notice_date: string | null;
  position: number | null;
  created_at: string;
};

const TABS = [
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "academic", label: "Academics", icon: BookOpen },
  { id: "exam", label: "Exams", icon: FileCheck },
  { id: "syllabus", label: "Syllabus", icon: Library },
  { id: "timetable", label: "Timetables", icon: CalendarClock },
] as const;

function formatDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function NoticeItem({ n }: { n: CampusNoticeRow }) {
  return (
    <li>
      <a
        href={n.file_url ?? n.source_url}
        target={n.file_url ? "_blank" : undefined}
        rel="noreferrer"
        className="flex items-start gap-3.5 p-3.5 rounded-2xl border border-slate-200/70 bg-white/70 hover:border-accent/40 hover:shadow-sm hover:-translate-y-px transition-all duration-200 group"
      >
        <span className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-accent transition-colors">
            {n.title}
          </span>
          <span className="mt-1.5 flex items-center gap-2 text-[11px] font-bold text-slate-400">
            {n.notice_date && <span>{formatDate(n.notice_date)}</span>}
            {n.file_url && <span className="text-emerald-600">Mirrored PDF</span>}
          </span>
        </span>
        <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-accent shrink-0 mt-1 transition-colors" />
      </a>
    </li>
  );
}

export default function CampusMirror({ notices }: { notices: CampusNoticeRow[] }) {
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("announcements");
  const [searchQuery, setSearchQuery] = useState("");

  const searchLower = searchQuery.trim().toLowerCase();
  const searchResults = searchLower
    ? notices.filter((n) => n.title.toLowerCase().includes(searchLower))
    : [];

  const grouped = TABS.map((tab) => ({
    ...tab,
    items: notices
      .filter((n) => n.category === tab.id)
      .sort((a, b) => {
        const pa = a.position ?? Number.MAX_SAFE_INTEGER;
        const pb = b.position ?? Number.MAX_SAFE_INTEGER;
        if (pa !== pb) return pa - pb;
        return (b.notice_date ?? "").localeCompare(a.notice_date ?? "");
      }),
  }));

  const current = grouped.find((g) => g.id === active)!;

  return (
    <div className="card rounded-3xl overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 sm:px-7 pt-5 sm:pt-6 pb-0">
        <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 shrink-0">
          College corner
        </h2>
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search all documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200/80 rounded-full pl-10 pr-4 py-2 text-sm font-medium text-slate-700 outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition-all"
          />
        </div>
      </div>

      {!searchLower ? (
        <div className="flex gap-2 px-5 sm:px-7 py-5 overflow-x-auto scrollbar-none">
          {grouped.map((tab) => {
            const Icon = tab.icon;
            const activeTab = tab.id === active;
            return (
              <button
                key={tab.id}
                onClick={() => setActive(tab.id)}
                aria-pressed={activeTab}
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                  activeTab
                    ? "bg-ink text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    activeTab ? "bg-white/20 text-white" : "bg-white text-slate-500"
                  }`}
                >
                  {tab.items.length}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="px-5 sm:px-7 py-5">
          <h3 className="text-sm font-bold text-slate-500">
            Found {searchResults.length} {searchResults.length === 1 ? "result" : "results"} for "{searchQuery}"
          </h3>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={searchLower ? "search" : active}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="px-5 sm:px-7 pb-5 sm:pb-6"
        >
          {searchLower ? (
            searchResults.length === 0 ? (
              <div className="py-10 text-center text-sm font-semibold text-slate-400">
                No documents found matching your search.
              </div>
            ) : (
              <ul className="space-y-2.5">
                {searchResults.map(n => <NoticeItem key={n.id} n={n} />)}
              </ul>
            )
          ) : current.items.length === 0 ? (
            <div className="py-10 text-center text-sm font-semibold text-slate-400">
              No updates available at the moment.
            </div>
          ) : (
            (() => {
              if (current.items.length === 0) return null;
              
              if (active === "syllabus") {
                const grouped: Record<string, CampusNoticeRow[]> = {
                  "B.Tech / B.Arch": [],
                  "M.Tech / M.Arch": [],
                  "Dual Degree": [],
                  "Other Programs": [],
                  "General": []
                };
                
                current.items.forEach(item => {
                  const t = item.title.toLowerCase();
                  if (t.includes("b.tech") || t.includes("b.arch") || t.includes("bachelor") || t.includes("ug")) {
                    grouped["B.Tech / B.Arch"].push(item);
                  } else if (t.includes("m.tech") || t.includes("m.arch") || t.includes("master") || t.includes("pg") || t.includes("mtech")) {
                    grouped["M.Tech / M.Arch"].push(item);
                  } else if (t.includes("dual degree") || t.includes("dual")) {
                    grouped["Dual Degree"].push(item);
                  } else if (t.includes("mba") || t.includes("m.sc") || t.includes("msc") || t.includes("phd") || t.includes("ph.d")) {
                    grouped["Other Programs"].push(item);
                  } else {
                    grouped["General"].push(item);
                  }
                });

                return (
                  <div className="space-y-8">
                    {Object.entries(grouped).filter(([_, arr]) => arr.length > 0).map(([groupName, items]) => (
                      <div key={groupName}>
                        <h3 className="font-display font-bold text-lg text-slate-900 mb-3">{groupName}</h3>
                        <ul className="space-y-2.5">
                          {items.map(n => <NoticeItem key={n.id} n={n} />)}
                        </ul>
                      </div>
                    ))}
                  </div>
                );
              }
              
              return (
                <ul className="space-y-2.5">
                  {current.items.map(n => <NoticeItem key={n.id} n={n} />)}
                </ul>
              );
            })()
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
