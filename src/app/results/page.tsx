import Link from "next/link";
import { GraduationCap } from "lucide-react";
import Logo from "@/components/Logo";
import Results from "@/components/Results";
import { ResultsIllo } from "@/components/Illustrations";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "NITH Results & CG Calculator",
  description:
    "Search NIT Hamirpur semester-wise results, calculate CGPA, and view your rank/percentile instantly.",
  openGraph: {
    title: "NITH Results & CG Calculator | CampusConnect",
    description:
      "Search NIT Hamirpur semester-wise results, calculate CGPA, and view your rank/percentile instantly.",
    type: "website",
    locale: "en_IN",
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "CampusConnect Results & CG Calculator",
  applicationCategory: "EducationalApplication",
  description:
    "Search NIT Hamirpur exam results by roll number. Cached copy of the official NITH results portal with CGPA calculation.",
  url: "https://nith-campusconnect.pages.dev/results",
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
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
      </main>

      <footer className="py-8 text-center text-xs font-semibold text-slate-400">
        CampusConnect · NIT Hamirpur
      </footer>
    </div>
  );
}
