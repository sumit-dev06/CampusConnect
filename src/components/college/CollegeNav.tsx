"use client";

import { useEffect, useState } from "react";
import {
  Briefcase,
  SlidersHorizontal,
  IndianRupee,
  Users,
  Award,
  GraduationCap,
  MapPin,
  HelpCircle,
  Building2,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "cutoff", label: "Cutoff", icon: SlidersHorizontal },
  { id: "placements", label: "Placements", icon: Briefcase },
  { id: "fees", label: "Fees", icon: IndianRupee },
  { id: "seat-matrix", label: "Seats", icon: Users },
  { id: "ranking", label: "Rankings", icon: Award },
  { id: "overview", label: "Overview", icon: Building2 },
  { id: "admission", label: "Admission", icon: GraduationCap },
  { id: "connectivity", label: "Connectivity", icon: MapPin },
  { id: "faq", label: "FAQ", icon: HelpCircle },
];

export default function CollegeNav() {
  const [activeSection, setActiveSection] = useState("cutoff");

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollPos = window.scrollY + 140;
          for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
            const item = NAV_ITEMS[i];
            const el = document.getElementById(item.id);
            if (el && el.offsetTop <= scrollPos) {
              setActiveSection(item.id);
              break;
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -90;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <nav aria-label="College page sections" className="sticky top-16 z-40 bg-white/95 border-b border-slate-200/80 shadow-2xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-2 hide-scrollbar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                aria-label={`Jump to ${item.label} section`}
                aria-current={isActive ? "true" : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-all shrink-0 ${
                  isActive
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
