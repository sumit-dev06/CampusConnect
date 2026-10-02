import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  Award,
  ChevronRight,
  GraduationCap,
  HelpCircle,
  MapPin,
  Plane,
  Train,
  Bus,
} from "lucide-react";
import Logo from "@/components/Logo";
import SessionNav from "@/components/SessionNav";
import CollegeNav from "@/components/college/CollegeNav";
import CutoffSection, { CutoffDataset } from "@/components/college/CutoffSection";
import PlacementsSection from "@/components/college/PlacementsSection";
import FeeSection from "@/components/college/FeeSection";
import SeatMatrixSection from "@/components/college/SeatMatrixSection";
import cutoff2026 from "@/data/college/cutoff-2026.json";
import {
  OVERVIEW_FACTS,
  RANKINGS_DATA,
  CONNECTIVITY_INFO,
  COLLEGE_FAQS,
} from "@/data/college/general";

// Only provide General category to the initial HTML (~23 KB raw) for fast mobile FCP/LCP
const INITIAL_CUTOFF_2026: CutoffDataset = {
  General: (cutoff2026 as unknown as CutoffDataset).General,
};

export const metadata: Metadata = {
  title: "NIT Hamirpur: Cutoff, Placements, Fees, Admission & Ranking 2026",
  description:
    "NIT Hamirpur 2026 admission guide: JoSAA and CSAB cutoff closing ranks (2026, 2025, 2024), branchwise placement packages (highest, average, median CTC), fee structure, seat matrix, NIRF ranking, and admission process.",
  keywords: [
    "NIT Hamirpur cutoff",
    "nit hamirpur placements",
    "nit hamirpur branchwise placements",
    "nit hamirpur",
    "nit hamirpur cse cutoff",
    "nit hamirpur closing ranks jossaa",
    "nit hamirpur csab closing ranks",
    "nit hamirpur highest package",
    "nit hamirpur average package",
    "nit hamirpur fees",
    "nit hamirpur fee structure",
    "nit hamirpur ece cutoff",
    "nit hamirpur ranking",
    "nit hamirpur nirf ranking",
    "nit hamirpur seat matrix",
    "nit hamirpur admission 2026",
    "nit hamirpur home state cutoff",
    "nit hamirpur other state cutoff",
  ],
  openGraph: {
    title: "NIT Hamirpur: Cutoff, Placements, Fees, Admission & Ranking 2026",
    description:
      "NIT Hamirpur branch-wise placements, JoSAA and CSAB cutoff closing ranks, fees, seat matrix, and admission criteria.",
    url: "https://nith-campusconnect.pages.dev/college",
    siteName: "CampusConnect-nith",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "https://nith-campusconnect.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "NIT Hamirpur College Directory - CampusConnect",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NIT Hamirpur: Cutoff, Placements, Fees, Admission & Ranking 2026",
    description:
      "NIT Hamirpur branch-wise placements, JoSAA and CSAB cutoff closing ranks, fees, and admission criteria.",
    images: ["https://nith-campusconnect.pages.dev/og-image.png"],
  },
  alternates: {
    canonical: "https://nith-campusconnect.pages.dev/college",
  },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "https://nith-campusconnect.pages.dev",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "NIT Hamirpur",
      item: "https://nith-campusconnect.pages.dev/college",
    },
  ],
};

const COLLEGE_SCHEMA_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "CollegeOrUniversity",
  name: "National Institute of Technology Hamirpur",
  alternateName: ["NIT Hamirpur", "NITH"],
  url: "https://nith-campusconnect.pages.dev/college",
  logo: "https://nith-campusconnect.pages.dev/og-image.png",
  description:
    "National Institute of Technology Hamirpur (NITH) is a public technical institute of national importance located in Hamirpur, Himachal Pradesh.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Anu Road",
    addressLocality: "Hamirpur",
    addressRegion: "Himachal Pradesh",
    postalCode: "177005",
    addressCountry: "IN",
  },
  foundingDate: "1986",
  sameAs: [
    "https://nith.ac.in",
    "https://en.wikipedia.org/wiki/National_Institute_of_Technology,_Hamirpur",
  ],
};

const FAQ_SCHEMA_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: COLLEGE_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.a,
    },
  })),
};

export default function CollegePage() {
  return (
    <div className="min-h-screen flex flex-col text-slate-900 bg-[#fafaf9]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(COLLEGE_SCHEMA_JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA_JSON_LD) }}
      />

      {/* Top App Bar */}
      <nav aria-label="Main navigation" className="fixed top-0 inset-x-0 z-50 bg-white/85 backdrop-blur-xl border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
          <Link href="/" aria-label="CampusConnect home">
            <Logo />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
              <Building2 className="w-3.5 h-3.5 text-accent" />
              NIT Hamirpur
            </span>
            <SessionNav />
          </div>
        </div>
      </nav>

      {/* Concise Header */}
      <header className="pt-20 pb-5 sm:pt-24 sm:pb-7 bg-white border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-3 sm:px-6">
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-slate-400 mb-2">
            <Link href="/" className="hover:text-slate-700 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <span className="text-slate-700 font-semibold">NIT Hamirpur</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="max-w-2xl">
              <h1 className="font-display font-bold text-xl sm:text-2xl md:text-3xl text-slate-900 tracking-tight">
                NIT Hamirpur: Cutoff, Placements, Fees and Ranking
              </h1>
              <p className="text-slate-600 font-medium text-xs sm:text-sm mt-1 leading-relaxed">
                Academic records for National Institute of Technology Hamirpur (NITH). JoSAA and CSAB closing ranks across categories, branch-wise placement packages, and seat matrix.
              </p>
            </div>

            {/* Quick Factual Meta Pills */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-medium text-slate-600 shrink-0">
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-slate-100 border border-slate-200">
                NIRF Engg #97
              </span>
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-slate-100 border border-slate-200">
                Max ₹58 LPA
              </span>
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-slate-100 border border-slate-200">
                Avg ₹10.05 LPA
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Sticky Table-of-Contents Navigation */}
      <CollegeNav />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-3 sm:px-6 py-6 sm:py-8 space-y-8 sm:space-y-12">
        {/* Priority Section 1: Cutoff Ranks (2026, 2025, 2024) */}
        <CutoffSection initialData={INITIAL_CUTOFF_2026} />

        {/* Priority Section 2: Branch-Wise Placements */}
        <PlacementsSection />

        {/* Section 3: Fee Structure */}
        <FeeSection />

        {/* Section 4: Seat Matrix */}
        <SeatMatrixSection />

        {/* Section 5: Rankings */}
        <section id="ranking" className="scroll-mt-24 space-y-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
              <Award className="w-3.5 h-3.5 text-accent" />
              Institutional Standings
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 tracking-tight">
              NIRF and Global Rankings
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="card rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs">
              <div className="px-3.5 py-2 bg-slate-50/80 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-wider">
                National Rankings
              </div>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                {RANKINGS_DATA.national.map((item, idx) => (
                  <div key={idx} className="p-2.5 sm:p-3 sm:px-4 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-900 block">{item.body}</span>
                      <span className="text-slate-500 text-[11px]">{item.category}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-accent">{item.latest}</span>
                      {item.previous !== "--" && (
                        <span className="text-[10px] text-slate-400 block">Prev: {item.previous}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs">
              <div className="px-3.5 py-2 bg-slate-50/80 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-wider">
                International Rankings
              </div>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                {RANKINGS_DATA.international.map((item, idx) => (
                  <div key={idx} className="p-2.5 sm:p-3 sm:px-4 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-900 block">{item.body}</span>
                      <span className="text-slate-500 text-[11px]">{item.category}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-900">{item.latest}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Overview Facts */}
        <section id="overview" className="scroll-mt-24 space-y-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
              <Building2 className="w-3.5 h-3.5 text-accent" />
              Institute Profile
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 tracking-tight">
              Institute Facts and Details
            </h2>
          </div>

          <div className="card rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 text-xs sm:text-sm">
              <div className="divide-y divide-slate-100">
                {OVERVIEW_FACTS.slice(0, 5).map((fact, idx) => (
                  <div key={idx} className="p-2.5 sm:p-3 sm:px-4 flex items-center justify-between">
                    <span className="text-slate-500 font-medium">{fact.label}</span>
                    <span className="font-semibold text-slate-900 text-right">{fact.value}</span>
                  </div>
                ))}
              </div>
              <div className="divide-y divide-slate-100">
                {OVERVIEW_FACTS.slice(5).map((fact, idx) => (
                  <div key={idx} className="p-2.5 sm:p-3 sm:px-4 flex items-center justify-between">
                    <span className="text-slate-500 font-medium">{fact.label}</span>
                    <span className="font-semibold text-slate-900 text-right">{fact.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 7: Admission Procedure */}
        <section id="admission" className="scroll-mt-24 space-y-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
              <GraduationCap className="w-3.5 h-3.5 text-accent" />
              Admission Steps
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 tracking-tight">
              Admission Procedure
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="card rounded-2xl p-3.5 border border-slate-200/80 space-y-1">
              <span className="text-xs font-bold text-accent">Step 1</span>
              <h3 className="font-bold text-xs sm:text-sm text-slate-900">JEE Main Examination</h3>
              <p className="text-[11px] sm:text-xs text-slate-600 font-medium leading-relaxed">
                Register and sit for JEE Main Paper 1 (Paper 2 for B.Arch). Candidates must satisfy the 75% Class 12 board criterion or top 20 percentile cutoff.
              </p>
            </div>

            <div className="card rounded-2xl p-3.5 border border-slate-200/80 space-y-1">
              <span className="text-xs font-bold text-accent">Step 2</span>
              <h3 className="font-bold text-xs sm:text-sm text-slate-900">JoSAA Counselling</h3>
              <p className="text-[11px] sm:text-xs text-slate-600 font-medium leading-relaxed">
                Participate in centralized JoSAA rounds by filling NIT Hamirpur branch preferences. Seats are allocated based on category ranks and state quota.
              </p>
            </div>

            <div className="card rounded-2xl p-3.5 border border-slate-200/80 space-y-1">
              <span className="text-xs font-bold text-accent">Step 3</span>
              <h3 className="font-bold text-xs sm:text-sm text-slate-900">CSAB Special Rounds</h3>
              <p className="text-[11px] sm:text-xs text-slate-600 font-medium leading-relaxed">
                Vacant seats after JoSAA are offered through CSAB Special Rounds I and II based on All India CRL ranks.
              </p>
            </div>
          </div>
        </section>

        {/* Section 8: Connectivity */}
        <section id="connectivity" className="scroll-mt-24 space-y-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
              <MapPin className="w-3.5 h-3.5 text-accent" />
              Location & Transport
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 tracking-tight">
              How to Reach NIT Hamirpur
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {CONNECTIVITY_INFO.map((item, idx) => {
              const Icon = idx === 0 ? Plane : idx === 1 ? Train : Bus;
              return (
                <div key={idx} className="card rounded-2xl p-3.5 border border-slate-200/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-900 font-bold text-xs sm:text-sm">
                    <Icon className="w-3.5 h-3.5 text-accent shrink-0" />
                    <span>{item.title}</span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-600 font-medium leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 9: FAQ */}
        <section id="faq" className="scroll-mt-24 space-y-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
              <HelpCircle className="w-3.5 h-3.5 text-accent" />
              Reference
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {COLLEGE_FAQS.map((item, idx) => (
              <div key={idx} className="card rounded-2xl p-3.5 border border-slate-200/80 space-y-1">
                <h3 className="font-bold text-xs sm:text-sm text-slate-900 leading-snug">
                  {item.q}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 font-medium leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-slate-200/70 bg-white py-5 mt-10">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs font-medium text-slate-500">
          <div className="flex items-center gap-2">
            <Logo />
            <span>&copy; {new Date().getFullYear()} CampusConnect</span>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <Link href="/college" className="text-slate-900 font-semibold hover:text-accent transition-colors">
              College
            </Link>
            <Link href="/results" className="hover:text-slate-900 transition-colors">
              Results
            </Link>
            <Link href="/cutoff" className="hover:text-slate-900 transition-colors">
              Cutoff Guide
            </Link>
            <Link href="/explore" className="hover:text-slate-900 transition-colors">
              Clubs
            </Link>
            <Link href="/privacy" className="hover:text-slate-900 transition-colors">
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
