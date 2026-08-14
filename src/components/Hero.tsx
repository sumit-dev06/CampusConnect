"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, LayoutDashboard } from "lucide-react";
import { motion } from "motion/react";
import { CampusScene } from "./Illustrations";
import { createClient } from "@/lib/supabase/client";

export default function Hero() {
  const [hasUser, setHasUser] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      if (!cancelled) setHasUser(!!data.session);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-12 sm:pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-8 items-center">
        <div className="max-w-2xl">
          <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-[4.4rem] tracking-tight leading-[1.02] text-slate-900 animate-fade-in-up">
            NIT Hamirpur
            <br />
            <span className="relative inline-block">
              <span className="text-accent">Results & Campus.</span>
              <motion.span
                aria-hidden
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="absolute left-0 -bottom-2 h-1.5 w-full origin-left rounded-full bg-accent/20"
              />
            </span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-slate-600 font-medium leading-relaxed max-w-xl animate-fade-in-up" style={{ animationDelay: '150ms' }}>
            Check NITH semester results, calculate your CGPA, join the campus marketplace, and discuss in the tech corner. One place for the whole college.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
              {hasUser ? (
                <Link href="/dashboard" className="btn btn-ink px-7 py-3.5 text-base">
                  <LayoutDashboard className="w-5 h-5 mr-1.5" />
                  Open Dashboard
                </Link>
              ) : (
                <Link href="/results" className="btn btn-ink px-7 py-3.5 text-base">
                  <Search className="w-5 h-5 mr-1.5" />
                  See Results
                </Link>
              )}
            </motion.div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
              <a href="#inside" className="btn btn-ghost px-7 py-3.5 text-base">
                See what&apos;s inside
              </a>
            </motion.div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 34, rotate: -2 }}
          animate={{ opacity: 1, y: 0, rotate: -1.5 }}
          transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div className="card rounded-3xl p-4 sm:p-6 dot-grid relative overflow-hidden rotate-[-1.5deg]">
            <CampusScene />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
