"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, LayoutDashboard, GraduationCap } from "lucide-react";
import { CampusScene } from "./Illustrations";
import { createClient } from "@/lib/supabase/client";

export default function Hero() {
  const [hasUser, setHasUser] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      setHasUser(!!session);
    });
  }, []);
  return (
    <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-12 sm:pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-8 items-center">
        <div className="max-w-2xl">
          <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-[4.4rem] tracking-tight leading-[1.02] text-slate-900 animate-rise">
            NIT Hamirpur
            <br />
            <span className="relative inline-block">
              <span className="text-accent">Results & Campus.</span>
              <span
                aria-hidden
                className="absolute left-0 -bottom-2 h-1.5 w-full origin-left rounded-full bg-accent/20 animate-draw"
              />
            </span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-slate-600 font-medium leading-relaxed max-w-xl animate-fade-in-up" style={{ animationDelay: '150ms' }}>
            Check NITH results, calculate your CGPA, explore cutoff ranks and branch placements, and join the campus marketplace.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            <div className="transition-transform duration-150 hover:scale-[1.02] active:scale-[0.97]">
              {hasUser ? (
                <Link href="/dashboard" className="btn btn-ink min-w-[190px] sm:min-w-0 px-5 py-2.5 sm:px-6 sm:py-3 text-sm sm:text-base justify-center">
                  <LayoutDashboard className="w-4 h-4 sm:w-5 sm:h-5 mr-1.5" />
                  Open Dashboard
                </Link>
              ) : (
                <Link href="/results" className="btn btn-ink min-w-[190px] sm:min-w-0 px-5 py-2.5 sm:px-6 sm:py-3 text-sm sm:text-base justify-center">
                  <Search className="w-4 h-4 sm:w-5 sm:h-5 mr-1.5" />
                  See Results
                </Link>
              )}
            </div>
            <div className="transition-transform duration-150 hover:scale-[1.02] active:scale-[0.97]">
              <Link href="/college" className="btn btn-ink min-w-[190px] sm:min-w-0 px-4 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-base justify-center">
                <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 mr-1.5" />
                Cutoff & Placements
              </Link>
            </div>
            <div className="transition-transform duration-150 hover:scale-[1.02] active:scale-[0.97]">
              <a href="#inside" className="btn btn-ghost px-5 py-2.5 sm:px-5 sm:py-3 text-sm sm:text-base">
                Explore App
              </a>
            </div>
          </div>
        </div>

          <div className="relative animate-fade-in-up" style={{ animationDelay: '350ms' }}>
            <div className="card rounded-3xl p-4 sm:p-6 dot-grid relative overflow-hidden rotate-[-1.5deg]">
              <CampusScene />
            </div>
          </div>
        </div>
      </section>
    );
}
