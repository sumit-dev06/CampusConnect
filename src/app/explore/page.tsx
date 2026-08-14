import Link from "next/link";
import { Building } from "lucide-react";
import Logo from "@/components/Logo";
import ExploreCollege from "@/components/ExploreCollege";
import SessionNav from "@/components/SessionNav";
import { CornerIllo } from "@/components/Illustrations";

export const metadata = {
  title: "NIT Hamirpur Clubs, Societies & Fests",
  description:
    "Discover the technical clubs, cultural societies and major fests at NIT Hamirpur, including NIMBUS and Hill'ffair. A complete directory of campus communities at one of the best NITs in India.",
  openGraph: {
    title: "NIT Hamirpur Clubs, Societies & Fests | CampusConnect",
    description:
      "Discover the technical clubs, cultural societies and major fests at NIT Hamirpur, including NIMBUS and Hill'ffair.",
    type: "website",
    locale: "en_IN",
    url: "https://nith-campusconnect.pages.dev/explore",
    siteName: "CampusConnect-nith",
    images: [
      {
        url: "https://nith-campusconnect.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "CampusConnect NIT Hamirpur explore page",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NIT Hamirpur Clubs, Societies & Fests",
    description:
      "A complete directory of technical clubs, cultural societies and fests at NIT Hamirpur.",
    images: ["https://nith-campusconnect.pages.dev/og-image.png"],
  },
  alternates: {
    canonical: "https://nith-campusconnect.pages.dev/explore",
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "CampusConnect Explore NITH",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any",
  description:
    "Comprehensive guide to NIT Hamirpur clubs, societies, technical teams, and cultural fests like NIMBUS and Hill'ffair.",
  url: "https://nith-campusconnect.pages.dev/explore",
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
};

export default function ExplorePage() {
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
              <Building className="w-4 h-4" />
              Explore College
            </span>
            <SessionNav />
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-24 pb-16 max-w-4xl mx-auto w-full px-4 sm:px-8">
        <div className="mb-8 flex items-start justify-between gap-6">
          <div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">
              Explore NITH
            </h1>
            <p className="text-slate-500 font-medium mt-3">
              Discover technical teams, cultural clubs, societies, and major fests at NIT Hamirpur. Everything you need to know about campus life outside the classroom is right here. NIT Hamirpur boasts a vibrant extracurricular scene that complements its rigorous academics. Whether you are passionate about coding, robotics, literature, dance, or photography, there is a community waiting for you. Get involved in the annual technical fest NIMBUS or the cultural fest Hill&apos;ffair. Learn the crucial difference between year-round societies and technical clubs. Participating in these activities not only enriches your college experience but also helps you build a strong resume, leading to better campus placement nit hamirpur opportunities. Explore the directory below to find your perfect fit and make the most out of your time at one of the best NITs in India.
            </p>
          </div>
          <div className="hidden sm:block w-28 lg:w-36 shrink-0 rotate-3">
            <CornerIllo />
          </div>
        </div>
        
        <ExploreCollege />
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
