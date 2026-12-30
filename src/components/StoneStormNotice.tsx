"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ExternalLink, Heart, X } from "lucide-react";

const NOTICE_KEY = "cc-stone-storm-notice";
const GAME_URL =
  "https://play.google.com/store/apps/details?id=com.castlesmashers.game";
const SHOW_DELAY_MS = 600;
const AUTO_DISMISS_MS = 12000;

export default function StoneStormNotice() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(NOTICE_KEY)) return;
    } catch {
      return;
    }

    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem(NOTICE_KEY, "1");
      } catch {
        return;
      }
      setVisible(true);
    }, SHOW_DELAY_MS);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setVisible(false);
  }, [pathname]);

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => setVisible(false), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setVisible(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible]);

  if (!visible) return null;

  return (
    <aside
      role="status"
      aria-label="Stone Storm game announcement"
      className="fixed inset-x-4 top-20 z-[60] mx-auto max-w-md rounded-2xl border border-slate-200/80 bg-white shadow-lg animate-scale-up"
    >
      <a
        href={GAME_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => setVisible(false)}
        className="flex items-center gap-3 p-3.5 pr-12 sm:p-4 sm:pr-12"
      >
        <img
          src="/stone-storm-icon.png"
          alt="Stone Storm app icon"
          width={48}
          height={48}
          className="h-12 w-12 shrink-0 rounded-xl object-cover"
        />
        <span className="min-w-0 flex-1">
          <span className="btn btn-ink px-3 py-1.5 text-xs">
            Get it on Google Play
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          </span>
          <span className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-slate-400">
            <Heart className="h-3 w-3 text-accent" aria-hidden />
            Developed with love by NITHians.
          </span>
        </span>
      </a>

      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss Stone Storm notification"
        className="absolute right-2.5 top-2.5 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
      >
        <X className="h-4 w-4" aria-hidden />
      </button>
    </aside>
  );
}
