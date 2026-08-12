import Link from "next/link";
import {
  Terminal,
  Store,
  Compass,
  GraduationCap,
  BadgeCheck,
  Lock,
  LogIn,
  Search,
} from "lucide-react";
import Logo from "@/components/Logo";
import Hero from "@/components/Hero";
import Reveal from "@/components/Reveal";
import TiltCard from "@/components/TiltCard";
import NewNoticeBanner from "@/components/NewNoticeBanner";
import { createClient } from "@/lib/supabase/server";
import {
  TechCornerIllo,
  MarketIllo,
  LostFoundIllo,
  CornerIllo,
  ResultsIllo,
} from "@/components/Illustrations";

export const metadata = {
  title: "CampusConnect | NIT Hamirpur",
  description:
    "The student-only platform for NIT Hamirpur. A tech corner for discussions, build logs and collab requests, give & take items, lost & found, every NITH result, and announcements, syllabus and timetables mirrored from nith.ac.in.",
  keywords: [
    "NIT Hamirpur",
    "NITH",
    "results",
    "roll number",
    "exam results",
    "syllabus",
    "announcements",
    "student portal",
    "campus connect",
  ],
  openGraph: {
    title: "CampusConnect | NIT Hamirpur",
    description:
      "Student-only platform for NIT Hamirpur. Results lookup, announcements, syllabus, marketplace and more.",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "CampusConnect | NIT Hamirpur",
    description:
      "Student-only platform for NIT Hamirpur. Results, announcements, marketplace and more.",
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "CampusConnect",
  url: "https://campusconnect.in",
  description:
    "Student-only platform for NIT Hamirpur: results lookup, announcements, syllabus, timetables, marketplace and lost & found.",
  inLanguage: "en-IN",
  publisher: {
    "@type": "Organization",
    name: "CampusConnect",
    description: "Unofficial student project at NIT Hamirpur",
  },
};

export default async function LandingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: latestNotices } = await supabase
    .from("campus_notices")
    .select("id, category, title, created_at")
    .order("created_at", { ascending: false })
    .limit(3);

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      <nav className="fixed top-0 inset-x-0 z-50 bg-white/75 backdrop-blur-xl border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Logo />
          <div className="hidden md:flex items-center gap-8">
            <Link href="/results" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition">
              Results
            </Link>
            <Link href="/campus" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition">
              College corner
            </Link>
            <a href="#inside" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition">
              Inside the app
            </a>
            <a href="#campus" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition">
              Campus only
            </a>
          </div>
          {user ? (
            <Link href="/dashboard" className="btn btn-ink px-3 py-1.5 text-xs sm:px-5 sm:py-2.5 sm:text-sm">
              Dashboard
            </Link>
          ) : (
            <Link href="/login" className="btn btn-ink px-3 py-1.5 text-xs sm:px-5 sm:py-2.5 sm:text-sm">
              Sign in
            </Link>
          )}
        </div>
      </nav>

      <main className="flex-1 pt-16">
        <Hero hasUser={!!user} />
        <NewNoticeBanner notices={latestNotices ?? []} />

        <section id="results" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 scroll-mt-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <Reveal>
                <h2 className="mt-5 font-display font-bold text-4xl sm:text-5xl tracking-tight leading-[1.05]">
                  Every result,
                  <br />
                  <span className="text-accent">every roll number.</span>
                </h2>
                <p className="mt-5 text-slate-600 font-medium leading-relaxed max-w-md text-lg">
                  Type a roll number like 25BEC102 and get every semester, subject
                  and grade instantly, cached so it works even when the portal is down.
                </p>
                <div className="mt-7">
                  <Link href="/results" className="btn btn-ink px-7 py-3.5 text-base">
                    Open the Results page
                  </Link>
                </div>
              </Reveal>
            </div>
            <Reveal delay={0.12}>
              <div className="card rounded-3xl p-6 sm:p-8 dot-grid relative overflow-hidden rotate-[1.2deg]">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <div className="w-44 sm:w-52 shrink-0">
                    <ResultsIllo />
                  </div>
                  <ul className="space-y-3.5 text-sm font-medium text-slate-700">
                    <li className="flex items-start gap-3">
                      <span className="mt-0.5 w-6 h-6 rounded-lg bg-accent-soft text-accent flex items-center justify-center shrink-0">
                        <Search className="w-3.5 h-3.5" />
                      </span>
                      Every semester, subject and grade for any roll, cached campus-wide.
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-0.5 w-6 h-6 rounded-lg bg-accent-soft text-accent flex items-center justify-center shrink-0">
                        <GraduationCap className="w-3.5 h-3.5" />
                      </span>
                      No login, no noise: results stay open to the whole campus.
                    </li>
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="inside" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 scroll-mt-20">
          <Reveal className="mb-12">
            <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-tight leading-[1.05]">
              Four tools,
              <br />
              <span className="text-accent">one campus.</span>
            </h2>
            <p className="mt-4 text-slate-600 font-medium max-w-xl text-lg">
              Everything is tied to a real NITH account. Discuss, list, report, search.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <TiltCard className="card-hover md:col-span-2 p-7 sm:p-10 flex flex-col sm:flex-row items-center gap-6 sm:gap-10 min-h-[240px]">
              <div className="flex-1">
                <span className="inline-flex w-12 h-12 rounded-2xl bg-accent-soft text-accent items-center justify-center">
                  <Terminal className="w-6 h-6" />
                </span>
                <h3 className="mt-5 font-display font-bold text-2xl sm:text-3xl">Tech Corner</h3>
                <p className="mt-2 text-slate-600 leading-relaxed max-w-md">
                  The coding corner of NITH: discussions, build logs and collab
                  requests in markdown with code blocks, tags and upvotes. Post
                  under a username, so your real name stays yours.
                </p>
                <p className="mt-5 text-sm font-semibold text-slate-400">
                  Find a GSoC partner, show what you built, ask for feedback.
                </p>
              </div>
              <div className="w-44 sm:w-56 shrink-0 -rotate-2">
                <TechCornerIllo />
              </div>
            </TiltCard>

            <TiltCard className="card-hover p-7 sm:p-8 flex flex-col justify-between min-h-[260px]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 items-center justify-center">
                    <Store className="w-6 h-6" />
                  </span>
                  <h3 className="mt-5 font-display font-bold text-2xl">Marketplace</h3>
                </div>
                <div className="w-24 sm:w-28 shrink-0 rotate-3">
                  <MarketIllo />
                </div>
              </div>
              <p className="mt-5 text-slate-600 leading-relaxed text-sm">
                List what you don&apos;t use with a photo. Lab coat, mechanical
                dress, cooler. Price ₹0 to give it away.
              </p>
              <p className="mt-5 text-sm font-semibold text-slate-400">
                Recent: lab coat ₹0, cooler ₹500.
              </p>
            </TiltCard>

            <TiltCard className="card-hover p-7 sm:p-8 flex flex-col justify-between min-h-[260px]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 items-center justify-center">
                    <Compass className="w-6 h-6" />
                  </span>
                  <h3 className="mt-5 font-display font-bold text-2xl">Lost & Found</h3>
                </div>
                <div className="w-24 sm:w-28 shrink-0 -rotate-3">
                  <LostFoundIllo />
                </div>
              </div>
              <p className="mt-5 text-slate-600 leading-relaxed text-sm">
                Lost your ID card? Found a key? Post it, tag the location, and
                reach the other person by email.
              </p>
              <p className="mt-5 text-sm font-semibold text-slate-400">
                Tagged by campus location, not by chance.
              </p>
            </TiltCard>

            <TiltCard className="card-hover md:col-span-2 p-7 sm:p-10 flex flex-col sm:flex-row items-center gap-6 sm:gap-10 min-h-[240px]">
              <div className="w-44 sm:w-56 shrink-0 rotate-2">
                <CornerIllo />
              </div>
              <div className="flex-1">
                <span className="inline-flex w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 items-center justify-center">
                  <GraduationCap className="w-6 h-6" />
                </span>
                <h3 className="mt-5 font-display font-bold text-2xl sm:text-3xl">
                  <Link href="/campus" className="hover:text-accent transition-colors">
                    College corner
                  </Link>
                </h3>
                <p className="mt-2 text-slate-600 leading-relaxed max-w-md">
                  Every department&apos;s course structure and syllabus, plus class
                  timetables and exam schedules, mirrored so they open instantly
                  even when nith.ac.in is down.
                </p>
                <p className="mt-5 text-sm font-semibold">
                  <Link href="/campus" className="text-accent hover:text-accent-deep transition-colors">
                    Browse the College corner page.
                  </Link>
                </p>
              </div>
            </TiltCard>
          </div>
        </section>

        <section id="campus-mirror" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 scroll-mt-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <Reveal className="order-2 lg:order-1">
              <div className="card rounded-3xl p-6 sm:p-8 dot-grid relative overflow-hidden rotate-[-1.2deg]">
                <div className="w-64 sm:w-72 mx-auto">
                  <CornerIllo />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  {["Announcements", "Syllabus PDFs", "Timetables"].map((c) => (
                    <div key={c} className="bg-white/80 border border-slate-200/80 rounded-xl px-2 py-3">
                      <p className="font-display font-bold text-lg text-slate-900 leading-none">
                        {c === "Announcements" ? "16" : c === "Syllabus PDFs" ? "81" : "2"}
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1.5">
                        {c}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-center text-[11px] font-semibold text-slate-400">
                  Copied from nith.ac.in and kept up to date.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="order-1 lg:order-2">
              <h2 className="mt-5 font-display font-bold text-4xl sm:text-5xl tracking-tight leading-[1.05]">
                The college portal,
                <br />
                <span className="text-accent">cached for the campus.</span>
              </h2>
              <p className="mt-5 text-slate-600 font-medium leading-relaxed max-w-md text-lg">
                Announcements, academic notices, exam schedules, syllabus PDFs and
                timetables. Documents are mirrored, so they open fast and stay up
                even when nith.ac.in is slow.
              </p>
              <div className="mt-7">
                <Link href="/campus" className="btn btn-ink px-7 py-3.5 text-base">
                  Open the College corner
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="campus" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 scroll-mt-20">
          <Reveal>
            <div className="card rounded-3xl overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-2">
                <div className="p-8 sm:p-12 bg-slate-900 text-white flex flex-col justify-center relative overflow-hidden">
                  <div className="absolute inset-0 dot-grid opacity-30" />
                  <div className="relative">
                    <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-tight leading-[1.05]">
                      Campus only,
                      <br />
                      <span className="text-accent-light">by design.</span>
                    </h2>
                    <p className="mt-4 text-slate-300 leading-relaxed max-w-sm">
                      No open signups, no outsiders, no spam. The barrier to entry is
                      deliberately real: a college Google account plus your roll number.
                    </p>
                  </div>
                </div>
                <div className="p-8 sm:p-12 space-y-8 bg-white/70">
                  <div className="flex gap-4">
                    <span className="w-11 h-11 rounded-2xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
                      <LogIn className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="font-bold text-slate-900">Sign in with your Google account</h3>
                      <p className="mt-1 text-sm text-slate-500 font-medium">
                        The account you already use for college.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="w-11 h-11 rounded-2xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
                      <BadgeCheck className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="font-bold text-slate-900">Add your roll number and hostel</h3>
                      <p className="mt-1 text-sm text-slate-500 font-medium">
                        One-time setup. It tags everything you post.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="w-11 h-11 rounded-2xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
                      <Lock className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="font-bold text-slate-900">Everything stays inside NITH</h3>
                      <p className="mt-1 text-sm text-slate-500 font-medium">
                        Contact happens by email, between students only.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <Reveal>
            <div className="card rounded-3xl bg-slate-900 text-white overflow-hidden relative">
              <div className="absolute inset-0 dot-grid opacity-25" />
              <div className="relative px-8 sm:px-14 py-14 sm:py-16 text-center">
                <p className="text-[11px] font-bold uppercase tracking-widest text-accent-light">
                  NIT Hamirpur, one login away
                </p>
                <h2 className="mt-4 font-display font-bold text-4xl sm:text-5xl tracking-tight leading-[1.05]">
                  Built by students,
                  <br />
                  for students.
                </h2>
                <p className="mt-5 text-slate-300 font-medium max-w-xl mx-auto leading-relaxed">
                  Results are mirrored from the official portal, and everything else
                  is posted by your own batchmates. Your roll number is the ticket in.
                </p>
                {user ? (
                  <Link href="/dashboard" className="btn btn-accent mt-9 px-8 py-3.5 text-base">
                    Open the dashboard
                  </Link>
                ) : (
                  <Link href="/login" className="btn btn-accent mt-9 px-8 py-3.5 text-base">
                    Sign in with Google
                  </Link>
                )}
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="py-8 text-center text-xs font-semibold text-slate-400">
        CampusConnect · NIT Hamirpur
      </footer>
    </div>
  );
}
