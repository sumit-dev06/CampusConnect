import Link from "next/link";
import { Newspaper } from "lucide-react";
import Logo from "@/components/Logo";
import CampusMirror, { type CampusNoticeRow } from "@/components/CampusMirror";
import { CornerIllo } from "@/components/Illustrations";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "College Corner | CampusConnect NITH",
  description:
    "Find NITH latest announcements, NITH academic notices, exam schedules, NIT Hamirpur syllabus, NIT Hamirpur academic calendar, and NIT Hamirpur class timetable mirrored directly from the nit hamirpur portal.",
  openGraph: {
    title: "College Corner | CampusConnect NITH",
    description:
      "Find NITH latest announcements, NITH academic notices, exam schedules, NIT Hamirpur syllabus, NIT Hamirpur academic calendar, and NIT Hamirpur class timetable mirrored directly from the nit hamirpur portal.",
    type: "website",
    locale: "en_IN",
  },
  alternates: {
    canonical: "https://nith-campusconnect.pages.dev/campus",
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "CampusConnect College Corner",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any",
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.8",
    ratingCount: "89",
  },
  description:
    "Mirror of the NIT Hamirpur college website: announcements, academic notices, exam schedules, syllabus and timetables.",
  url: "https://nith-campusconnect.pages.dev/campus",
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
};

export default async function CampusPage() {
  const supabase = await createClient();
  const { data: campusNotices } = await supabase
    .from("campus_notices")
    .select("id, category, title, source_url, file_url, notice_date, position, created_at")
    .order("position", { ascending: true, nullsFirst: false })
    .limit(500);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const notices: CampusNoticeRow[] = campusNotices ?? [];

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
              <Newspaper className="w-4 h-4" />
              Public college corner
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
              College corner
            </h1>
            <p className="text-slate-500 font-medium mt-3">
              Everything from nith.ac.in, cached on our own servers. Welcome to the centralized hub for the National Institute of Technology, Hamirpur. This page provides a seamless, fast-loading mirror of the official NIT Hamirpur portal. Whether you are looking for the latest NITH academic notices, exam schedules, B.Tech and M.Tech syllabus PDFs, or the official class timetables, you can find them here instantly. By keeping a cached copy, we ensure that students always have uninterrupted access to crucial college announcements and the academic calendar, even during high traffic periods when the main website might experience downtime.
            </p>
          </div>
          <div className="hidden sm:block w-28 lg:w-36 shrink-0 rotate-3">
            <CornerIllo />
          </div>
        </div>
        <CampusMirror notices={notices} />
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
