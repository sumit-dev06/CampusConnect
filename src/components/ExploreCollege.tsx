"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ExternalLink, Globe } from "lucide-react";

type Club = {
  id: string;
  name: string;
  focus: string;
  insta: string | null;
};

const CATEGORIES = [
  { id: "tech", label: "Tech Clubs" },
  { id: "cultural", label: "Cultural" },
  { id: "societies", label: "Societies & Cells" },
  { id: "fests", label: "Major Fests" },
] as const;

const TECH_CLUBS: Club[] = [
  { id: "csec", name: "CSEC (Computer Science Engineers' Community)", focus: "Computer Science, Hackathons (HACK NITH, Enigma)", insta: "csec_nith" },
  { id: "spec", name: "S.P.E.C-NITH", focus: "ECE Society, Electronics, Electrothon", insta: "s.p.e.c_nith" },
  { id: "exe", name: "Team .EXE", focus: "CSE Departmental Team", insta: "teamexenith" },
  { id: "appteam", name: "App Team NITH", focus: "App Development, Official Fest Apps", insta: "appteam_nith" },
  { id: "vibhav", name: "Team Vibhav", focus: "ECE Departmental Team", insta: "team_vibhav" },
  { id: "ojas", name: "Team OJAS", focus: "Electrical Departmental Team", insta: "team_ojas_nith" },
  { id: "metamorph", name: "Team Metamorph", focus: "Materials/Metallurgy Departmental Team", insta: "metamorph_nith" },
  { id: "robo", name: "Robotics Society NITH", focus: "Interdisciplinary Robotics, Roboweek", insta: "robosocnith" },
  { id: "glug", name: "GLUG NITH", focus: "GNU/Linux Users Group, Open Source", insta: "glugnith" },
  { id: "iste", name: "Team ISTE NITH", focus: "Indian Society for Technical Education", insta: "teamistenith" },
  { id: "pixo", name: "Pixonoids", focus: "Photography, Videography, Design, Web", insta: "pixonoids" },
];

const CULTURAL_CLUBS: Club[] = [
  { id: "pravah", name: "PRAVAH — Dramatics Club", focus: "Theatre, Street Plays (Manthan)", insta: "dramatics_nith" },
  { id: "music", name: "Music Club NITH", focus: "Music, Bands, Singing", insta: "musicclubnith" },
  { id: "english", name: "English Club NITH", focus: "Literary, Debate, Youth Parliament (MUN)", insta: "nithenglishclub" },
  { id: "pr", name: "PR Club", focus: "Public Relations, Fest Publicity", insta: "pr_nith" },
];

const SOCIETIES: Club[] = [
  { id: "ecell", name: "E-Cell NIT Hamirpur", focus: "Entrepreneurship & Startups", insta: "ecell_nith" },
  { id: "nss", name: "NSS NITH", focus: "National Service Scheme, Community Service", insta: null },
  { id: "ncc", name: "NCC NITH", focus: "Naval Wing, Discipline & National Service", insta: null },
  { id: "ham", name: "Ham Radio Society", focus: "Amateur Radio, Aeromodelling", insta: null },
];

const FESTS: Club[] = [
  { id: "nimbus", name: "NIMBUS", focus: "Annual Technical Fest (Usually in April). Features RoboWars, WebSmash, and branch-wise team showcases.", insta: "festnimbus" },
  { id: "hillffair", name: "Hill'ffair", focus: "Annual Cultural Fest (Usually in Oct-Nov). Dance, Drama, Pro-Nights.", insta: "hillffair_nith" },
  { id: "lalkaar", name: "Lalkaar", focus: "Annual Sports Meet", insta: null },
  { id: "official", name: "NIT Hamirpur Official", focus: "Official NITH photography and community updates.", insta: "nit_hamirpur" },
];

export default function ExploreCollege() {
  const [activeTab, setActiveTab] = useState<typeof CATEGORIES[number]["id"]>("tech");

  const activeData =
    activeTab === "tech"
      ? TECH_CLUBS
      : activeTab === "cultural"
      ? CULTURAL_CLUBS
      : activeTab === "societies"
      ? SOCIETIES
      : FESTS;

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
                  <h3 className="font-bold text-slate-900 text-lg leading-tight">{item.name}</h3>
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
