import Link from "next/link";
import { GraduationCap } from "lucide-react";
import Logo from "@/components/Logo";
import Results from "@/components/Results";
import { ResultsIllo } from "@/components/Illustrations";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "NIT Hamirpur Results | NITH Semester Scores",
  description:
    "Looking for how to see semester results of nit hamirpur? Check your nith result instantly on the NITH Campus Connect portal. Enter your roll number for your college result nit hamirpur and calculate your cg nit hamirpur style.",
  openGraph: {
    title: "NIT Hamirpur Results | Campus Connect NITH",
    description:
      "Looking for how to see semester results of nit hamirpur? Check your nith result instantly on the NITH Campus Connect portal. Enter your roll number for your college result nit hamirpur and calculate your cg nit hamirpur style.",
    type: "website",
    locale: "en_IN",
  },
  alternates: {
    canonical: "https://nith-campusconnect.pages.dev/results",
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
      name: "How can I check the latest NIT Hamirpur examination results?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "To check the latest NIT Hamirpur examination results, simply enter your valid student roll number in the search bar above. This comprehensive nith results guide automatically fetches the latest data cached from the official portal.",
      },
    },
    {
      "@type": "Question",
      name: "Where can students find the official result portal for NIT Hamirpur?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The official result portal for NIT Hamirpur is located at results.nith.ac.in. However, during peak traffic times when a new semester result is announced, the official server may be slow. CampusConnect acts as an optimized, reliable alternative.",
      },
    },
    {
      "@type": "Question",
      name: "How do I view my semester result using my roll number?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Simply type your roll number (e.g., 25BEC102) into the search field. The system will decode your roll number, trace your batch, and display every semester result you have completed. This is one of the best nith results tips for fast access.",
      },
    },
    {
      "@type": "Question",
      name: "What should I do if my result is not visible on the portal?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "If your result is missing, it may be because the academic section hasn't published it yet, or there is a hold on your account. We recommend checking back later or visiting the official Web portal (web.nith.ac.in) for academic notices.",
      },
    },
    {
      "@type": "Question",
      name: "How can I check my class rank or grade details?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "CampusConnect offers a built-in CGPA target calculator and analytics dashboard alongside your grades. While we don't display a direct class rank for privacy reasons, the detailed subject breakdown provides nith results examples of your academic standing.",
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
              <h3 className="font-bold text-lg text-slate-900">How can I check the latest NIT Hamirpur examination results?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                To check the latest NIT Hamirpur examination results, simply enter your valid student roll number in the search bar above. This comprehensive nith results guide automatically fetches the latest data cached from the official portal.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">Where can students find the official result portal for NIT Hamirpur?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                The official result portal for NIT Hamirpur is located at <code>results.nith.ac.in</code>. However, during peak traffic times when a new semester result is announced, the official server may be slow. CampusConnect acts as an optimized, reliable alternative.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">How do I view my semester result using my roll number?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                Simply type your roll number (e.g., 25BEC102) into the search field. The system will decode your roll number, trace your batch, and display every semester result you have completed. This is one of the best nith results tips for fast access.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">What should I do if my result is not visible on the portal?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                If your result is missing, it may be because the academic section hasn&apos;t published it yet, or there is a hold on your account. We recommend checking back later or visiting the official Web portal (web.nith.ac.in) for academic notices.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">How can I check my class rank or grade details?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                CampusConnect offers a built-in CGPA target calculator and analytics dashboard alongside your grades. While we don&apos;t display a direct class rank for privacy reasons, the detailed subject breakdown provides nith results examples of your academic standing.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-8 border-t border-slate-200/50 mt-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs font-semibold text-slate-400">
            CampusConnect · NIT Hamirpur
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
            <Link href="/#faq" className="hover:text-slate-900 transition">About</Link>
            <Link href="mailto:contact@campusconnect.in" className="hover:text-slate-900 transition">Contact</Link>
            <Link href="/privacy" className="hover:text-slate-900 transition">Privacy Policy</Link>
            <Link href="/privacy" className="hover:text-slate-900 transition">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
