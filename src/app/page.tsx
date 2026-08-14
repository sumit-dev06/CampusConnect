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
  ArrowRight,
} from "lucide-react";
import Logo from "@/components/Logo";
import Hero from "@/components/Hero";
import Reveal from "@/components/Reveal";
import TiltCard from "@/components/TiltCard";
import NewNoticeBanner from "@/components/NewNoticeBanner";
import SessionNav from "@/components/SessionNav";
import {
  TechCornerIllo,
  MarketIllo,
  LostFoundIllo,
  CornerIllo,
  ResultsIllo,
} from "@/components/Illustrations";





export default async function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "CampusConnect NIT Hamirpur",
              url: "https://nith-campusconnect.pages.dev",
              applicationCategory: "EducationalApplication",
              operatingSystem: "Any",
              description:
                "Student-built platform for NIT Hamirpur: NITH semester results, college notice mirror, marketplace and more.",
              provider: {
                "@type": "Organization",
                name: "CampusConnect NIT Hamirpur",
                url: "https://nith-campusconnect.pages.dev",
              },
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "INR",
              },
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "What is CampusConnect NITH?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "CampusConnect is a student-built platform for the National Institute of Technology, Hamirpur. It brings together a fast way to check NIT Hamirpur semester results, a mirror of NITH academic notices and syllabus, a student marketplace, lost and found, and a community space, all tied to a real NITH account.",
                  },
                },
                {
                  "@type": "Question",
                  name: "How to check NIT Hamirpur semester results?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Checking your NIT Hamirpur semester results is instant on CampusConnect. We maintain a cached mirror of the official results portal. Enter your roll number to view your result, and use the built-in target CG calculator, which understands the NIT Hamirpur grading system, to work out the SGPI you need next semester.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Where can I find NITH academic notices and syllabus?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "The College Corner caches NITH announcements, academic notices, exam schedules, syllabus PDFs and class timetables so they load instantly even when nith.ac.in is slow or down. Documents are mirrored as PDFs and kept up to date.",
                  },
                },
                {
                  "@type": "Question",
                  name: "What is the NIT Hamirpur cut-off for B.Tech admission?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "NIT Hamirpur B.Tech admissions go through JoSAA counselling, which publishes opening and closing ranks per branch, category and round every year. Computer Science and Electronics typically have the highest cut-offs, while seats also fill through CSAB in later rounds. See the NIT Hamirpur cut-off guide on this site for how cut-offs work and where to check official numbers.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Is NIT Hamirpur one of the best NITs in India?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "NIT Hamirpur consistently ranks among the best NITs in India in national rankings, known for its strong engineering and architecture programs, good placement record, and an affordable fee structure. Its campus in the Himalayan foothills also makes it one of the most scenic NIT campuses.",
                  },
                },
              ],
            },
          ]),
        }}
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
            <Link href="/explore" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition">
              Explore NITH
            </Link>
            <a href="#inside" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition">
              Inside the app
            </a>
            <a href="#campus" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition">
              Campus only
            </a>
          </div>
          <SessionNav compact />
        </div>
      </nav>

      <main className="flex-1 pt-16">
        <Hero />
        <NewNoticeBanner />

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
                <p className="mt-4 text-sm font-semibold text-slate-500">
                  New to NITH? See how{" "}
                  <Link href="/cutoff" className="text-accent hover:text-accent-deep transition-colors">
                    NIT Hamirpur cut-off ranks
                  </Link>{" "}
                  work, or check the official portal at{" "}
                  <a
                    href="https://results.nith.ac.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:text-accent-deep transition-colors"
                  >
                    results.nith.ac.in
                  </a>
                  .
                </p>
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
              Five tools,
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
                <p className="mt-4">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-deep transition-colors"
                  >
                    Sign in to join the Tech Corner
                    <ArrowRight className="w-4 h-4" />
                  </Link>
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
              <p className="mt-4">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-deep transition-colors"
                >
                  List an item
                  <ArrowRight className="w-4 h-4" />
                </Link>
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
              <p className="mt-4">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-deep transition-colors"
                >
                  Post a lost and found report
                  <ArrowRight className="w-4 h-4" />
                </Link>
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
            
            <TiltCard className="card-hover md:col-span-2 p-7 sm:p-10 flex flex-col sm:flex-row items-center gap-6 sm:gap-10 min-h-[240px]">
              <div className="flex-1">
                <span className="inline-flex w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 items-center justify-center">
                  <BadgeCheck className="w-6 h-6" />
                </span>
                <h3 className="mt-5 font-display font-bold text-2xl sm:text-3xl">
                  <Link href="/explore" className="hover:text-accent transition-colors">
                    Explore NITH
                  </Link>
                </h3>
                <p className="mt-2 text-slate-600 leading-relaxed max-w-md">
                  A comprehensive directory of every student club, technical society, and major fest at NIT Hamirpur. Find official Instagram pages, learn their focus areas, and discover campus communities.
                </p>
                <p className="mt-5 text-sm font-semibold">
                  <Link href="/explore" className="text-accent hover:text-accent-deep transition-colors">
                    Explore societies and clubs.
                  </Link>
                </p>
              </div>
              <div className="w-44 sm:w-56 shrink-0 rotate-2">
                <MarketIllo />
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
                  Copied from{" "}
                  <a
                    href="https://nith.ac.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-500 hover:text-accent transition-colors"
                  >
                    nith.ac.in
                  </a>{" "}
                  and kept up to date.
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

        <section id="faq" className="max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-24 scroll-mt-20">
          <Reveal>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-10 text-center">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              <div className="card rounded-3xl p-6 sm:p-8">
                <h3 className="font-bold text-lg text-slate-900">What is CampusConnect NITH?</h3>
                <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                  CampusConnect is a student-built platform for the National Institute of Technology, Hamirpur. It brings together a fast way to check{" "}
                  <Link href="/results" className="text-accent font-semibold hover:text-accent-deep transition-colors">
                    NIT Hamirpur semester results
                  </Link>
                  , a mirror of{" "}
                  <Link href="/campus" className="text-accent font-semibold hover:text-accent-deep transition-colors">
                    NITH academic notices
                  </Link>{" "}
                  and syllabus, a student marketplace, lost and found, and a community space, all tied to a real NITH account.
                </p>
                <p className="mt-3 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                  Unlike official college portals, which are often slow or restricted, CampusConnect is designed to be mobile-friendly, fast, and accessible from anywhere.
                </p>
              </div>
              <div className="card rounded-3xl p-6 sm:p-8">
                <h3 className="font-bold text-lg text-slate-900">How to check NIT Hamirpur semester results?</h3>
                <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                  Checking your <strong>NIT Hamirpur semester results</strong> is instant on CampusConnect. We maintain a cached mirror of the official results portal. Enter your roll number to view your result, and use the built-in target CG calculator, which understands the <strong>NIT Hamirpur grading system</strong>, to work out the SGPI you need next semester.
                </p>
                <p className="mt-3 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                  You can view past semesters, track your progress, and know exactly what SGPI you need in upcoming semesters to reach your target CGPI before placements begin.
                </p>
              </div>
              <div className="card rounded-3xl p-6 sm:p-8">
                <h3 className="font-bold text-lg text-slate-900">Where can I find NITH academic notices and syllabus?</h3>
                <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                  The College Corner caches <strong>NITH announcements</strong>, <strong>NITH academic notices</strong>, exam schedules, <strong>NIT Hamirpur syllabus</strong> PDFs and <strong>class timetables</strong> so they load instantly even when nith.ac.in is slow or down.
                </p>
                <p className="mt-3 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                  Documents are neatly categorized into Announcements, Academics, Exams, Syllabus and Timetables, so you can find what you need without downloading dozens of PDFs from the official website.
                </p>
              </div>
              <div className="card rounded-3xl p-6 sm:p-8">
                <h3 className="font-bold text-lg text-slate-900">What is the NIT Hamirpur cut-off for B.Tech admission?</h3>
                <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                  NIT Hamirpur B.Tech admissions go through JoSAA counselling, which publishes <strong>opening and closing ranks</strong> per branch, category and round every year. Computer Science and Electronics typically have the highest cut-offs, and seats also fill through CSAB in later rounds.
                </p>
                <p className="mt-3 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                  See our <Link href="/cutoff" className="text-accent font-semibold hover:text-accent-deep transition-colors">NIT Hamirpur cut-off guide</Link> for how cut-offs work and where to check the official numbers.
                </p>
              </div>
              <div className="card rounded-3xl p-6 sm:p-8">
                <h3 className="font-bold text-lg text-slate-900">Is NIT Hamirpur one of the best NITs in India?</h3>
                <p className="mt-2 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                  NIT Hamirpur consistently ranks among the <strong>best NITs</strong> in India in national rankings, known for its strong engineering and architecture programs, a good placement record, and an affordable fee structure.
                </p>
                <p className="mt-3 text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                  Its campus in the Himalayan foothills also makes it one of the most scenic NIT campuses, with a close-knit community that makes student life enjoyable.
                </p>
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
                <SessionNav bottom />
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="py-8 border-t border-slate-200/50 mt-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs font-semibold text-slate-400">
            CampusConnect ·{" "}
            <a href="https://nith.ac.in" target="_blank" rel="noopener noreferrer" className="hover:text-slate-600 transition">
              NIT Hamirpur
            </a>{" "}
            ·{" "}
            <a href="https://josaa.nic.in" target="_blank" rel="noopener noreferrer" className="hover:text-slate-600 transition">
              JoSAA
            </a>
            <span className="ml-2 font-normal text-slate-400/80">
              (Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })})
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
            <Link href="/results" className="hover:text-slate-900 transition">Results</Link>
            <Link href="/campus" className="hover:text-slate-900 transition">College corner</Link>
            <Link href="/explore" className="hover:text-slate-900 transition">Explore NITH</Link>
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
