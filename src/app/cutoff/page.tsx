import Link from "next/link";
import { GraduationCap, Search, Trophy, ExternalLink, BookOpen } from "lucide-react";
import Logo from "@/components/Logo";
import SessionNav from "@/components/SessionNav";

export const metadata = {
  title: "NIT Hamirpur Cut-off | Opening & Closing Ranks",
  description:
    "How the NIT Hamirpur cut-off works: JoSAA opening and closing ranks for B.Tech admission, how categories and rounds affect cut-offs, which NITH branches have the highest cut-off, and where to check official numbers.",
  openGraph: {
    title: "NIT Hamirpur Cut-off | Campus Connect NITH",
    description:
      "How the NIT Hamirpur cut-off works: JoSAA opening and closing ranks for B.Tech admission, and where to check official numbers.",
    type: "website",
    locale: "en_IN",
    url: "https://nith-campusconnect.pages.dev/cutoff",
    siteName: "CampusConnect-nith",
    images: [
      {
        url: "https://nith-campusconnect.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "CampusConnect NIT Hamirpur cut-off guide",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NIT Hamirpur Cut-off | Opening & Closing Ranks",
    description:
      "How the NIT Hamirpur cut-off works: JoSAA opening and closing ranks for B.Tech admission.",
    images: ["https://nith-campusconnect.pages.dev/og-image.png"],
  },
  alternates: {
    canonical: "https://nith-campusconnect.pages.dev/cutoff",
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
      name: "NIT Hamirpur Cut-off",
      item: "https://nith-campusconnect.pages.dev/cutoff",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is the cut-off for NIT Hamirpur?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The NIT Hamirpur cut-off is the JEE Main rank at which B.Tech seats fill during JoSAA counselling. Each branch has an opening rank and a closing rank for every category and round. Computer Science and Electronics branches have the highest cut-offs at NITH, meaning they need the best JEE Main ranks.",
      },
    },
    {
      "@type": "Question",
      name: "Where can I check the official NIT Hamirpur cut-off?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "JoSAA publishes the official opening and closing ranks for NIT Hamirpur on josaa.nic.in after every counselling round. Later-round seats also fill through CSAB, whose data is published on csab.nic.in. Always use these official sources for year-specific numbers.",
      },
    },
    {
      "@type": "Question",
      name: "Does the NIT Hamirpur cut-off change every year?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. The cut-off changes every year because it depends on the number of applicants, their JEE Main scores, the JEE Main difficulty level, seat availability and counselling trends. Previous year cut-offs are a rough indicator, never a guarantee.",
      },
    },
    {
      "@type": "Question",
      name: "Do NIT Hamirpur cut-offs differ by category?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Seats are reserved for OBC-NCL, SC, ST, EWS and PwD candidates, so the cut-off for each category is different. General category seats need the best ranks, followed by OBC-NCL, EWS, SC and ST in that order.",
      },
    },
    {
      "@type": "Question",
      name: "Which NIT Hamirpur branch has the highest cut-off?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "At NIT Hamirpur, Computer Science and Engineering (CSE) has the highest cut-off, followed by Electronics and Communication Engineering (ECE). Branches like Civil, Mechanical, Electrical and Chemical have comparatively lower closing ranks, and more seats become available in later JoSAA rounds.",
      },
    },
  ],
};

export default function CutoffPage() {
  return (
    <div className="min-h-screen flex flex-col text-slate-900">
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
              Admission guide
            </span>
            <SessionNav />
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-24 pb-16 max-w-4xl mx-auto w-full px-4 sm:px-8">
        <div className="mb-10">
          <p className="section-eyebrow">Admissions guide</p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight mt-2">
            NIT Hamirpur Cut-off
          </h1>
          <p className="text-slate-500 font-medium mt-3">
            A plain-language guide to the NIT Hamirpur cut-off for B.Tech admission: how JoSAA opening and closing ranks work, how categories and rounds change the numbers, and where to check the official cut-offs. We do not publish year-specific figures here because the only numbers that matter come from JoSAA and CSAB after each counselling round. Already studying at NITH? Look up your <Link href="/results" className="text-accent font-semibold hover:text-accent-deep transition-colors">NIT Hamirpur semester results</Link> by roll number.
          </p>
        </div>

        <div className="space-y-8">
          <section className="card rounded-3xl p-6 sm:p-8">
            <span className="inline-flex w-11 h-11 rounded-2xl bg-accent-soft text-accent items-center justify-center">
              <Trophy className="w-5 h-5" />
            </span>
            <h2 className="mt-4 font-display font-bold text-2xl text-slate-900">
              What the cut-off actually means
            </h2>
            <p className="mt-3 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
              The cut-off for NIT Hamirpur is the JEE Main rank at which a branch&apos;s seats fill up during counselling. It is published as a pair of numbers for every branch, category and round:
            </p>
            <ul className="mt-4 space-y-3 text-sm sm:text-base font-medium text-slate-700">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 w-6 h-6 rounded-lg bg-accent-soft text-accent flex items-center justify-center shrink-0">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <span>
                  <strong className="text-slate-900">Opening rank</strong> - the best JEE Main rank among students admitted to that branch, the first seat that filled.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 w-6 h-6 rounded-lg bg-accent-soft text-accent flex items-center justify-center shrink-0">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <span>
                  <strong className="text-slate-900">Closing rank</strong> - the worst rank that still got a seat. If your rank is better than the closing rank of a branch in your category, you would likely be admitted in that round.
                </span>
              </li>
            </ul>
          </section>

          <section className="card rounded-3xl p-6 sm:p-8">
            <span className="inline-flex w-11 h-11 rounded-2xl bg-accent-soft text-accent items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </span>
            <h2 className="mt-4 font-display font-bold text-2xl text-slate-900">
              How the NITH cut-off is decided
            </h2>
            <p className="mt-3 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
              B.Tech admission to NIT Hamirpur happens through JoSAA, the Joint Seat Allocation Authority, in multiple rounds. The cut-off is not decided by the institute; it emerges from the counselling itself. Three things push it around every year:
            </p>
            <ul className="mt-4 space-y-3 text-sm sm:text-base font-medium text-slate-700">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 w-6 h-6 rounded-lg bg-accent-soft text-accent flex items-center justify-center shrink-0">1</span>
                <span><strong className="text-slate-900">Seat capacity</strong> - fewer seats, tougher cut-off.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 w-6 h-6 rounded-lg bg-accent-soft text-accent flex items-center justify-center shrink-0">2</span>
                <span><strong className="text-slate-900">Category</strong> - General seats need the best ranks; reserved category seats fill at progressively lower ranks.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 w-6 h-6 rounded-lg bg-accent-soft text-accent flex items-center justify-center shrink-0">3</span>
                <span><strong className="text-slate-900">Round</strong> - closing ranks keep rising in later rounds as students upgrade to other institutes, so a rank that missed in round 3 can still get a seat in round 5 through CSAB.</span>
              </li>
            </ul>
          </section>

          <section className="card rounded-3xl p-6 sm:p-8">
            <span className="inline-flex w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </span>
            <h2 className="mt-4 font-display font-bold text-2xl text-slate-900">
              Which NITH branches have the highest cut-off
            </h2>
            <p className="mt-3 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
              The ordering is stable across years. Computer Science and Engineering (CSE) consistently has the highest cut-off at NIT Hamirpur, followed by Electronics and Communication Engineering (ECE). Electrical, Mechanical, Civil, Chemical and the core branches fill at lower closing ranks, and additional seats open up in later rounds, so a slightly weaker rank can still land a seat in one of these branches.
            </p>
            <p className="mt-3 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
              Dual-degree programs and newer specializations behave differently from the standard B.Tech branches, so check their separate cut-off tables when they appear on JoSAA.
            </p>
          </section>

          <section className="card rounded-3xl p-6 sm:p-8">
            <span className="inline-flex w-11 h-11 rounded-2xl bg-amber-50 text-amber-500 items-center justify-center">
              <ExternalLink className="w-5 h-5" />
            </span>
            <h2 className="mt-4 font-display font-bold text-2xl text-slate-900">
              Where to check the official cut-off
            </h2>
            <p className="mt-3 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
              For year-specific numbers, always use the official sources:
            </p>
            <ul className="mt-4 space-y-3 text-sm sm:text-base font-medium text-slate-700">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 w-6 h-6 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">1</span>
                <span><a href="https://josaa.nic.in" target="_blank" rel="noopener noreferrer" className="text-accent font-semibold hover:text-accent-deep transition-colors">josaa.nic.in</a> - opening and closing ranks for every NIT, branch, category and round.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 w-6 h-6 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">2</span>
                <span><a href="https://csab.nic.in" target="_blank" rel="noopener noreferrer" className="text-accent font-semibold hover:text-accent-deep transition-colors">csab.nic.in</a> - seats filled in the later rounds and special phases.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 w-6 h-6 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">3</span>
                <span><a href="https://nith.ac.in" target="_blank" rel="noopener noreferrer" className="text-accent font-semibold hover:text-accent-deep transition-colors">nith.ac.in</a> - institute-level admission notices and seat matrix.</span>
              </li>
            </ul>
          </section>
        </div>

        <div className="mt-20 border-t border-slate-200/60 pt-12">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">What is the cut-off for NIT Hamirpur?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                The NIT Hamirpur cut-off is the JEE Main rank at which B.Tech seats fill during JoSAA counselling. Each branch has an opening rank and a closing rank for every category and round. Computer Science and Electronics branches have the highest cut-offs at NITH.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">Where can I check the official NIT Hamirpur cut-off?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                JoSAA publishes the official opening and closing ranks for NIT Hamirpur on <code>josaa.nic.in</code> after every counselling round. Later-round seats fill through CSAB, whose data is published on <code>csab.nic.in</code>. Always use these official sources for year-specific numbers.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">Does the NIT Hamirpur cut-off change every year?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                Yes. The cut-off changes every year because it depends on the number of applicants, their JEE Main scores, the difficulty level of the exam, seat availability and counselling trends. Previous year cut-offs are a rough indicator, never a guarantee.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">Do NIT Hamirpur cut-offs differ by category?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                Yes. Seats are reserved for OBC-NCL, SC, ST, EWS and PwD candidates, so the cut-off for each category is different. General category seats need the best ranks, followed by OBC-NCL, EWS, SC and ST in that order.
              </p>
            </div>
            <div className="card rounded-3xl p-6 sm:p-8">
              <h3 className="font-bold text-lg text-slate-900">Which NIT Hamirpur branch has the highest cut-off?</h3>
              <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                At NIT Hamirpur, Computer Science and Engineering (CSE) has the highest cut-off, followed by Electronics and Communication Engineering (ECE). Branches like Civil, Mechanical, Electrical and Chemical have comparatively lower closing ranks, and more seats become available in later JoSAA rounds.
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
