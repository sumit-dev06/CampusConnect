import Link from "next/link";
import { Newspaper } from "lucide-react";
import Logo from "@/components/Logo";
import CampusMirror, { type CampusNoticeRow } from "@/components/CampusMirror";
import SessionNav from "@/components/SessionNav";
import { CornerIllo } from "@/components/Illustrations";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "NIT Hamirpur Notices, Syllabus & Timetables",
  description:
    "NIT Hamirpur (NITH) announcements, academic notices, exam schedules, syllabus PDFs and class timetables, mirrored from nith.ac.in so they load fast and stay available. Browse the NIT Hamirpur academic calendar and download the complete NITH syllabus.",
  openGraph: {
    title: "NIT Hamirpur Notices, Syllabus & Timetables | Campus Connect NITH",
    description:
      "NIT Hamirpur (NITH) announcements, academic notices, exam schedules, syllabus PDFs and class timetables, mirrored from nith.ac.in.",
    type: "website",
    locale: "en_IN",
    url: "https://nith-campusconnect.pages.dev/campus",
    siteName: "CampusConnect-nith",
    images: [
      {
        url: "https://nith-campusconnect.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "CampusConnect NIT Hamirpur college corner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NIT Hamirpur Notices, Syllabus & Timetables",
    description:
      "NIT Hamirpur announcements, academic notices, exam schedules, syllabus and timetables, mirrored from nith.ac.in.",
    images: ["https://nith-campusconnect.pages.dev/og-image.png"],
  },
  alternates: {
    canonical: "https://nith-campusconnect.pages.dev/campus",
  },
};

export const runtime = "edge";

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "CampusConnect College Corner",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any",
  description:
    "Mirror of the NIT Hamirpur college website: announcements, academic notices, exam schedules, syllabus and timetables.",
  url: "https://nith-campusconnect.pages.dev/campus",
  provider: {
    "@type": "Organization",
    name: "CampusConnect NIT Hamirpur",
    url: "https://nith-campusconnect.pages.dev",
  },
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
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
      name: "NIT Hamirpur Notices & Syllabus",
      item: "https://nith-campusconnect.pages.dev/campus",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Where can I find the latest NIT Hamirpur academic notices?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "CampusConnect mirrors NITH academic notices, announcements and exam schedules from nith.ac.in. Use the tabs on this page to browse Announcements, Academics and Exams. Each notice links to the mirrored PDF when available, or to the official nith.ac.in page.",
      },
    },
    {
      "@type": "Question",
      name: "Where can I download the NIT Hamirpur syllabus?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The Syllabus tab lists B.Tech and M.Tech course structure and syllabus PDFs for every NIT Hamirpur department, mirrored from the official site so they open instantly even when nith.ac.in is slow or down.",
      },
    },
    {
      "@type": "Question",
      name: "Where can I check the NIT Hamirpur class timetable?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The Timetables tab mirrors the official NIT Hamirpur class timetables. Because nith.ac.in does not publish dates on notices, rows are ordered exactly as they appear on the official page.",
      },
    },
    {
      "@type": "Question",
      name: "How up to date is this mirror of the NIT Hamirpur portal?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The mirror is refreshed by a background scraper that pulls new notices from nith.ac.in and mirrors the linked PDF documents. Already mirrored files are skipped, so updates are fast and never duplicate.",
      },
    },
  ],
};

export default async function CampusPage() {
  const supabase = await createClient();
  const { data: campusNotices } = await supabase
    .from("campus_notices")
    .select("id, category, title, source_url, file_url, notice_date, position, created_at")
    .order("position", { ascending: true, nullsFirst: false })
    .limit(500);

  const notices: CampusNoticeRow[] = campusNotices ?? [];

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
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
              <Newspaper className="w-4 h-4" />
              Public college corner
            </span>
            <SessionNav />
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
              Everything from{" "}
              <a
                href="https://nith.ac.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent font-semibold hover:text-accent-deep transition-colors"
              >
                nith.ac.in
              </a>
              , cached on our own servers. Welcome to the centralized hub for the National Institute of Technology, Hamirpur. This page provides a seamless, fast-loading mirror of the official NIT Hamirpur portal. Whether you are looking for the latest NITH academic notices, exam schedules, B.Tech and M.Tech syllabus PDFs, or the official class timetables, you can find them here instantly. By keeping a cached copy, we ensure that students always have uninterrupted access to crucial college announcements and the academic calendar, even during high traffic periods when the main website might experience downtime.
            </p>
            <p className="text-sm font-semibold text-slate-500 mt-3">
              Also on CampusConnect:{" "}
              <Link href="/results" className="text-accent hover:text-accent-deep transition-colors">
                NIT Hamirpur semester results
              </Link>{" "}
              and the{" "}
              <Link href="/cutoff" className="text-accent hover:text-accent-deep transition-colors">
                B.Tech cut-off guide
              </Link>
              .
            </p>
          </div>
          <div className="hidden sm:block w-28 lg:w-36 shrink-0 rotate-3">
            <CornerIllo />
          </div>
        </div>
        <CampusMirror notices={notices} />

        <div className="mt-20 border-t border-slate-200/60 pt-12">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">Where can I find the latest NIT Hamirpur academic notices?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                CampusConnect mirrors NITH academic notices, announcements and exam schedules from nith.ac.in. Use the tabs on this page to browse Announcements, Academics and Exams. Each notice links to the mirrored PDF when available, or to the official nith.ac.in page.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">Where can I download the NIT Hamirpur syllabus?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                The Syllabus tab lists B.Tech and M.Tech course structure and syllabus PDFs for every NIT Hamirpur department, mirrored from the official site so they open instantly even when nith.ac.in is slow or down.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">Where can I check the NIT Hamirpur class timetable?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                The Timetables tab mirrors the official NIT Hamirpur class timetables. Because nith.ac.in does not publish dates on notices, rows are ordered exactly as they appear on the official page.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">How up to date is this mirror of the NIT Hamirpur portal?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                The mirror is refreshed by a background scraper that pulls new notices from nith.ac.in and mirrors the linked PDF documents. Already mirrored files are skipped, so updates are fast and never duplicate.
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
