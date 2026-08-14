"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Megaphone, X, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const STORAGE_KEY = "cc-last-seen-notice";
const FRESH_MS = 14 * 24 * 60 * 60 * 1000;

export type CampusNoticeLite = {
  id: string;
  category: string;
  title: string;
  created_at: string;
};

const CATEGORY_LABEL: Record<string, string> = {
  announcements: "New announcement",
  academic: "New academic notice",
  exam: "New exam schedule",
  syllabus: "New syllabus",
  timetable: "New timetable",
};

export default function NewNoticeBanner() {
  const [latest, setLatest] = useState<CampusNoticeLite | null>(null);
  const [checked, setChecked] = useState(false);
  const [seen, setSeen] = useState(false);
  const [fresh, setFresh] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return;
    fetch(
      `${url}/rest/v1/campus_notices?select=id,category,title,created_at&order=created_at.desc&limit=1`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` } }
    )
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: CampusNoticeLite[]) => {
        if (!cancelled && rows.length > 0) setLatest(rows[0]);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!latest) return;
    const run = async () => {
      let seenStored = false;
      try {
        seenStored = localStorage.getItem(STORAGE_KEY) === latest.id;
      } catch {
        seenStored = false;
      }
      setSeen(seenStored);
      setFresh(Date.now() - new Date(latest.created_at).getTime() < FRESH_MS);
      setChecked(true);

      if (!seenStored) {
        setTimeout(() => {
          setSeen(true);
          try {
            localStorage.setItem(STORAGE_KEY, latest.id);
          } catch {}
        }, 3000);
      }
    };
    void run();
  }, [latest]);

  if (!latest || !checked || !fresh || seen) return null;

  const label = CATEGORY_LABEL[latest.category] ?? "New in the College corner";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.96 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 w-[calc(100vw-2.5rem)] max-w-sm"
      >
        <div className="card rounded-2xl shadow-lg overflow-hidden">
          <div className="p-5">
            <div className="flex items-start gap-4">
              <span className="w-11 h-11 rounded-2xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
                <Megaphone className="w-5 h-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-accent">
                  {label}
                </p>
                <p className="mt-1.5 text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                  {latest.title}
                </p>
                <Link
                  href="/campus"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:text-accent-deep transition-colors"
                >
                  View in College corner
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <button
                onClick={() => {
                  setSeen(true);
                  try {
                    localStorage.setItem(STORAGE_KEY, latest.id);
                  } catch {
                    // storage unavailable, just hide for this visit
                  }
                }}
                aria-label="Dismiss notification"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
