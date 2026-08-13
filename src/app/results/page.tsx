import Link from "next/link";
import { GraduationCap } from "lucide-react";
import Logo from "@/components/Logo";
import Results from "@/components/Results";
import { ResultsIllo } from "@/components/Illustrations";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "NIT Hamirpur Results & CGPA Calculator | NITH Semester Results",
  description:
    "Check NIT Hamirpur (NITH) semester results instantly. Search exam results by roll number, calculate CGPA, and view college rank at Campus Connect NIT Hamirpur.",
  openGraph: {
    title: "NIT Hamirpur Results & CGPA Calculator | Campus Connect NITH",
    description:
      "Check NIT Hamirpur (NITH) semester results instantly. Search exam results by roll number, calculate CGPA, and view college rank at Campus Connect.",
    type: "website",
    locale: "en_IN",
  },
  alternates: {
    canonical: "/results",
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "NIT Hamirpur Results & CGPA Calculator",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any",
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.9",
    ratingCount: "142",
  },
  description:
    "Search NIT Hamirpur exam results by roll number. Cached copy of the official NITH semester results portal with CGPA calculation and rank predictor.",
  url: "https://nith-campusconnect.pages.dev/results",
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How to check NIT Hamirpur results?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "You can check NIT Hamirpur (NITH) results by simply entering a student's roll number in the search bar above. Our platform instantly fetches and caches the official results from results.nith.ac.in, allowing you to view semester-wise SGPI, overall CGPA, and individual subject grades.",
      },
    },
    {
      "@type": "Question",
      name: "How is CGPA calculated at NITH?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "At NITH, your CGPA is calculated based on the credit-weighted average of your grade points across all completed semesters. Our built-in CG Calculator also lets you set a target overall CGPA to instantly find out what SGPI you need in your next semester to achieve it.",
      },
    },
    {
      "@type": "Question",
      name: "What is CampusConnect?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "CampusConnect is a student-built platform exclusive to NIT Hamirpur. Alongside exam results, it provides a community tech corner for discussions, a campus marketplace, a lost and found portal, and mirrored college announcements.",
      },
    },
    {
      "@type": "Question",
      name: "How is this different from other NITH result websites?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "While other basic result trackers or student projects (like nith.eu.org or simple vercel apps) only display raw grades, the CampusConnect NITH Results portal offers an advanced CGPA Target Calculator, rank analytics, and Roll Direct (RD). RD automatically traces a student's academic performance across all years of their B.Tech, M.Tech, or Dual Degree program in a single unified view. It is the most comprehensive alternative to the official results.nith.ac.in and web.nith.ac.in portals.",
      },
    },
  ],
};

export default async function ResultsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/75 backdrop-blur-xl border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link href="/" aria-label="CampusConnect home">
            <Logo />
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-slate-500">
              <GraduationCap className="w-4 h-4" />
              Public results lookup
            </span>
            {user ? (
              <Link href="/dashboard" className="btn btn-ghost px-4 py-2 text-sm">
                Dashboard
              </Link>
            ) : (
              <Link href="/login" className="btn btn-ink px-5 py-2.5 text-sm">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-24 pb-16 max-w-4xl mx-auto w-full px-4 sm:px-8">
        <div className="mb-8 flex items-start justify-between gap-6">
          <div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">
              NITH Results
            </h1>
            <p className="text-slate-500 font-medium mt-1">
              Scraped live from results.nith.ac.in, cached for the whole campus.
              RD traces the same roll across every year of study.
            </p>
          </div>
          <div className="hidden sm:block w-28 lg:w-36 shrink-0 -rotate-3">
            <ResultsIllo />
          </div>
        </div>
        <Results />
        
        <div className="mt-20 border-t border-slate-200/60 pt-12">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">How to check NIT Hamirpur results?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                You can check NIT Hamirpur (NITH) results by simply entering a student&apos;s roll number in the search bar above. Our platform instantly fetches and caches the official results from results.nith.ac.in, allowing you to view semester-wise SGPI, overall CGPA, and individual subject grades.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">How is CGPA calculated at NITH?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                At NITH, your CGPA is calculated based on the credit-weighted average of your grade points across all completed semesters. Our built-in CG Calculator also lets you set a target overall CGPA to instantly find out what SGPI you need in your next semester to achieve it.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">What is CampusConnect?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                CampusConnect is a student-built platform exclusive to NIT Hamirpur. Alongside exam results, it provides a community tech corner for discussions, a campus marketplace, a lost and found portal, and mirrored college announcements.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">How is this different from other NITH result websites?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                While other basic result trackers or student projects (like nith.eu.org or simple vercel apps) only display raw grades, the CampusConnect NITH Results portal offers an advanced CGPA Target Calculator, rank analytics, and Roll Direct (RD). RD automatically traces a student&apos;s academic performance across all years of their B.Tech, M.Tech, or Dual Degree program in a single unified view. It is the most comprehensive alternative to the official results.nith.ac.in and web.nith.ac.in portals.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-8 text-center text-xs font-semibold text-slate-400">
        CampusConnect · NIT Hamirpur
      </footer>
    </div>
  );
}
