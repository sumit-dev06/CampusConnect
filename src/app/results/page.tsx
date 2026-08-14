import Link from "next/link";
import { GraduationCap } from "lucide-react";
import Logo from "@/components/Logo";
import Results from "@/components/Results";
import SessionNav from "@/components/SessionNav";
import { ResultsIllo } from "@/components/Illustrations";

export const metadata = {
  title: "NIT Hamirpur Results | NITH Semester Results",
  description:
    "Check NIT Hamirpur (NITH) semester results online by roll number. Search the cached mirror of the official NITH results portal, view semester-wise grades, and calculate your CGPA with the target CG calculator.",
  openGraph: {
    title: "NIT Hamirpur Results | Campus Connect NITH",
    description:
      "Check NIT Hamirpur (NITH) semester results online by roll number. Search the cached mirror of the official NITH results portal, view semester-wise grades, and calculate your CGPA with the target CG calculator.",
    type: "website",
    locale: "en_IN",
    url: "https://nith-campusconnect.pages.dev/results",
    siteName: "CampusConnect-nith",
    images: [
      {
        url: "https://nith-campusconnect.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "CampusConnect NIT Hamirpur results lookup",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NIT Hamirpur Results | Campus Connect NITH",
    description:
      "Check NIT Hamirpur (NITH) semester results online by roll number, with CGPA calculation built in.",
    images: ["https://nith-campusconnect.pages.dev/og-image.png"],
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
  description:
    "Search NIT Hamirpur exam results by roll number. Cached copy of the official NITH semester results portal with semester-wise grades, SGPI, CGPI and a target CG calculator.",
  url: "https://nith-campusconnect.pages.dev/results",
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
      name: "NIT Hamirpur Results",
      item: "https://nith-campusconnect.pages.dev/results",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How to check NIT Hamirpur semester results?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Enter your NITH roll number (for example 25BEC102) in the search box on this page. CampusConnect fetches your semester-wise result from a cached mirror of the official results.nith.ac.in portal and shows every semester, subject and grade, along with your SGPI and CGPI.",
      },
    },
    {
      "@type": "Question",
      name: "Where can students find the official result portal for NIT Hamirpur?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The official result portal for NIT Hamirpur is results.nith.ac.in. However, during peak traffic times when a new semester result is announced, the official server may be slow. CampusConnect keeps an optimized, cached copy that stays fast and available.",
      },
    },
    {
      "@type": "Question",
      name: "How do I view my semester result using my roll number?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Simply type your roll number into the search field. The system decodes your roll number, traces your batch across years of study, and displays every semester result you have completed. RD tracing shows the same roll for each year, so you can see the full academic history in one place.",
      },
    },
    {
      "@type": "Question",
      name: "What should I do if my result is not visible on the portal?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "If your result is missing, it may be because the academic section has not published it yet, or because your roll number was entered incorrectly. Check the spelling of your roll number and try again, or check back later. The official NIT Hamirpur website (nith.ac.in) publishes academic notices when results go live.",
      },
    },
    {
      "@type": "Question",
      name: "How can I calculate my CGPA for NIT Hamirpur placements?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Each result card includes a target CG calculator. Type the CGPI you want to reach and it computes the SGPI you need in your next semester, using your current semester-wise SGPI scores. If the target is already achieved or mathematically impossible, the calculator tells you.",
      },
    },
    {
      "@type": "Question",
      name: "Are NIT Hamirpur college results public?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. NIT Hamirpur publishes semester results by roll number on the official results portal, and CampusConnect mirrors those public results. No login is required to look up a result on this page.",
      },
    },
    {
      "@type": "Question",
      name: "When are NIT Hamirpur semester results declared?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "NIT Hamirpur declares semester results on results.nith.ac.in after the exam cell publishes them, usually a few weeks after the end-of-semester exams. CampusConnect mirrors the portal continuously, so the moment a result appears on the official site, it can be looked up here. NITH academic notices about result declarations are mirrored in the College Corner on the campus page.",
      },
    },
    {
      "@type": "Question",
      name: "How do I check a NIT Hamirpur result from a previous year?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The RD trace on this page follows the same roll number across every year of study. Enter your current roll number and the trace lists the same student under each year prefix, so you can open and compare semester results from previous years without remembering old roll formats.",
      },
    },
  ],
};

export default function ResultsPage() {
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
              <GraduationCap className="w-4 h-4" />
              Public results lookup
            </span>
            <SessionNav />
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-24 pb-16 max-w-4xl mx-auto w-full px-4 sm:px-8">
        <div className="mb-8 flex items-start justify-between gap-6">
          <div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">
              NIT Hamirpur Results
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
        <Results hideHeading />

        <div className="mt-20 border-t border-slate-200/60 pt-12 space-y-8">
          <section>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight mb-4">
              How NITH results work
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="card rounded-3xl p-6 sm:p-8">
                <h3 className="font-bold text-lg text-slate-900">Reading a roll number</h3>
                <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                  A NITH roll number like <code>25BEC102</code> packs three pieces of information: the admission year (25), the branch code (BEC, for B.Tech Electronics and Communication) and the serial number (102). Branch codes include BEC, DEC, BCS, DCS, BME, BCE, BEE, BMA, BMS, BAR, BPH and BCH. The RD trace on this page uses the same code to find the same student across every year of study.
                </p>
              </div>
              <div className="card rounded-3xl p-6 sm:p-8">
                <h3 className="font-bold text-lg text-slate-900">Grades, SGPI and CGPI</h3>
                <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                  Every subject in a NIT Hamirpur result card carries a grade, and every semester shows an SGPI (semester grade point index). Your overall CGPI is the cumulative index across all completed semesters, and it is the number placement companies look at. The target CG calculator in each card works backwards from a CGPI goal to the SGPI you need next semester.
                </p>
              </div>
            </div>
          </section>

          <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">How to check NIT Hamirpur semester results?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                Enter your NITH roll number (for example <code>25BEC102</code>) in the search box above. CampusConnect fetches your semester-wise result from a cached mirror of the official <code>results.nith.ac.in</code> portal and shows every semester, subject and grade, along with your SGPI and CGPI.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">Where can students find the official result portal for NIT Hamirpur?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                The official result portal for NIT Hamirpur is <code>results.nith.ac.in</code>. However, during peak traffic times when a new semester result is announced, the official server may be slow. CampusConnect keeps an optimized, cached copy that stays fast and available.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">How do I view my semester result using my roll number?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                Simply type your roll number into the search field. The system decodes your roll number, traces your batch across years of study, and displays every semester result you have completed. RD tracing shows the same roll for each year, so you can see the full academic history in one place.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">What should I do if my result is not visible on the portal?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                If your result is missing, it may be because the academic section has not published it yet, or because your roll number was entered incorrectly. Check the spelling of your roll number and try again, or check back later. The official NIT Hamirpur website (<code>nith.ac.in</code>) publishes academic notices when results go live.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">How can I calculate my CGPA for NIT Hamirpur placements?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                Each result card includes a target CG calculator. Type the CGPI you want to reach and it computes the SGPI you need in your next semester, using your current semester-wise SGPI scores. If the target is already achieved or mathematically impossible, the calculator tells you.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">Are NIT Hamirpur college results public?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                Yes. NIT Hamirpur publishes semester results by roll number on the official results portal, and CampusConnect mirrors those public results. No login is required to look up a result on this page.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">When are NIT Hamirpur semester results declared?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                NIT Hamirpur declares semester results on{" "}
                <a
                  href="https://results.nith.ac.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent font-semibold hover:text-accent-deep transition-colors"
                >
                  results.nith.ac.in
                </a>{" "}
                after the exam cell publishes them, usually a few weeks after the end-of-semester exams. CampusConnect mirrors the portal continuously, so the moment a result appears on the official site, it can be looked up here. NITH academic notices about result declarations are mirrored in the <Link href="/campus" className="text-accent font-semibold hover:text-accent-deep transition-colors">College Corner</Link>.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">How do I check a NIT Hamirpur result from a previous year?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                The RD trace on this page follows the same roll number across every year of study. Enter your current roll number and the trace lists the same student under each year prefix, so you can open and compare semester results from previous years without remembering old roll formats.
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
