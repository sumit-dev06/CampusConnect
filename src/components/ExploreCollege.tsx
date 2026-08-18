"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ExternalLink, Globe, Info } from "lucide-react";

type Club = {
  id: string;
  name: string;
  focus: string;
  insta: string | null;
  type: "society" | "club" | "fest" | "other";
};

const CATEGORIES = [
  { id: "tech", label: "Technical" },
  { id: "cultural", label: "Cultural" },
  { id: "societies", label: "Other Bodies" },
  { id: "fests", label: "Major Fests" },
] as const;

const TECH_CLUBS: Club[] = [
  { id: "csec", name: "CSEC (Computer Science Engineers' Community)", focus: "Computer Science, Hackathons (HACK NITH, Enigma)", insta: "csec_nith", type: "society" },
  { id: "spec", name: "S.P.E.C-NITH", focus: "ECE Society, Electronics, Electrothon", insta: "s.p.e.c_nith", type: "society" },
  { id: "robo", name: "Robotics Society NITH", focus: "Interdisciplinary Robotics, Roboweek", insta: "robosocnith", type: "society" },
  { id: "gdg", name: "GDG NIT Hamirpur", focus: "Google Developer Groups, Tech Community", insta: "gdg_nith", type: "society" },
  { id: "matcom", name: "MATCOM", focus: "Mathematics and Scientific Computing (MNC) Society", insta: "matcom_nith", type: "club" },
  { id: "exe", name: "Team .EXE", focus: "CSE Departmental Team", insta: "teamexenith", type: "club" },
  { id: "appteam", name: "App Team NITH", focus: "App Development, Official Fest Apps", insta: "appteam_nith", type: "club" },
  { id: "vibhav", name: "Team Vibhav", focus: "ECE Departmental Team", insta: "team_vibhav", type: "club" },
  { id: "ojas", name: "Team OJAS", focus: "Electrical Departmental Team", insta: "team_ojas_nith", type: "club" },
  { id: "metamorph", name: "Team Metamorph", focus: "Materials/Metallurgy Departmental Team", insta: "metamorph_nith", type: "club" },
  { id: "iste", name: "Team ISTE NITH", focus: "Indian Society for Technical Education", insta: "teamistenith", type: "society" },
  { id: "pixo", name: "Pixonoids", focus: "Photography, Videography, Design, Web", insta: "pixonoids", type: "club" },
];

const CULTURAL_CLUBS: Club[] = [
  { id: "pravah", name: "PRAVAH — Dramatics Club", focus: "Theatre, Street Plays (Manthan)", insta: "dramatics_nith", type: "club" },
  { id: "music", name: "Music Club NITH", focus: "Music, Bands, Singing", insta: "musicclubnith", type: "club" },
  { id: "english", name: "English Club NITH", focus: "Literary, Debate, Youth Parliament (MUN)", insta: "nithenglishclub", type: "club" },
  { id: "pr", name: "PR Club", focus: "Public Relations, Fest Publicity", insta: "pr_nith", type: "club" },
];

const SOCIETIES: Club[] = [
  { id: "ecell", name: "E-Cell NIT Hamirpur", focus: "Entrepreneurship & Startups", insta: "ecell_nith", type: "society" },
  { id: "finance", name: "Finance Club NITH", focus: "Finance, Consulting, and Investments", insta: null, type: "society" },
  { id: "tft", name: "TFT (The Finance Team)", focus: "Financial Literacy and Management", insta: null, type: "club" },
  { id: "nss", name: "NSS NITH", focus: "National Service Scheme, Community Service", insta: null, type: "society" },
  { id: "ncc", name: "NCC NITH", focus: "Naval Wing, Discipline & National Service", insta: null, type: "society" },
  { id: "ham", name: "Ham Radio Society", focus: "Amateur Radio, Aeromodelling", insta: null, type: "society" },
];

const FESTS: Club[] = [
  { id: "nimbus", name: "NIMBUS", focus: "Annual Technical Fest (Usually in April). Features RoboWars, WebSmash, and branch-wise team showcases.", insta: "festnimbus", type: "fest" },
  { id: "hillffair", name: "Hill'ffair", focus: "Annual Cultural Fest (Usually in Oct-Nov). Dance, Drama, Pro-Nights.", insta: "hillffair_nith", type: "fest" },
  { id: "lalkaar", name: "Lalkaar", focus: "Annual Sports Meet", insta: null, type: "fest" },
  { id: "official", name: "NIT Hamirpur Official", focus: "Official NITH photography and community updates.", insta: "nit_hamirpur", type: "other" },
];

export default function ExploreCollege() {
  const [activeTab, setActiveTab] = useState<typeof CATEGORIES[number]["id"]>("tech");

  const rawData =
    activeTab === "tech"
      ? TECH_CLUBS
      : activeTab === "cultural"
      ? CULTURAL_CLUBS
      : activeTab === "societies"
      ? SOCIETIES
      : FESTS;

  // Sort so societies appear first, then clubs
  const activeData = useMemo(() => {
    return [...rawData].sort((a, b) => {
      if (a.type === "society" && b.type !== "society") return -1;
      if (a.type !== "society" && b.type === "society") return 1;
      return 0;
    });
  }, [rawData]);

  return (
    <div className="space-y-8">
      <div className="flex p-1.5 bg-slate-200/50 rounded-2xl overflow-x-auto snap-x hide-scrollbar">
        {CATEGORIES.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex-1 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap snap-center shrink-0 ${
                isActive ? "text-slate-900" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="explore-tab"
                  className="absolute inset-0 bg-white rounded-xl shadow-sm border border-slate-200/60"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>
      
      {(activeTab === "tech" || activeTab === "cultural") && (
        <div className="bg-blue-50/50 border border-blue-100/50 rounded-2xl p-4 flex gap-3 text-sm text-slate-600 font-medium leading-relaxed">
          <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
          <p>
            <strong>Note on structure:</strong> Societies operate and organize events throughout the entire academic year, whereas departmental Clubs are primarily active around the annual fests (like NIMBUS) where they participate and compete as technical teams.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <AnimatePresence mode="popLayout">
          {activeData.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="card p-6 flex flex-col h-full bg-white/70"
            >
              <div className="flex-1">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg leading-tight">{item.name}</h3>
                    {item.type === "society" && (
                      <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-accent-soft text-accent border border-accent/10">
                        Society
                      </span>
                    )}
                    {item.type === "club" && (
                      <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-slate-100 text-slate-500 border border-slate-200">
                        Club
                      </span>
                    )}
                  </div>
                  {item.insta ? (
                    <a
                      href={`https://instagram.com/${item.insta}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 w-8 h-8 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center hover:bg-rose-100 transition-colors"
                      title="Instagram"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <div className="shrink-0 w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
                      <Globe className="w-4 h-4" />
                    </div>
                  )}
                </div>
                <p className="mt-3 text-sm text-slate-600 font-medium leading-relaxed">
                  {item.focus}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
