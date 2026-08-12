import { Metadata } from "next";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import Logo from "@/components/Logo";
import Results from "@/components/Results";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }: { params: Promise<{ roll: string }> }): Promise<Metadata> {
  const p = await params;
  const roll = p.roll.toUpperCase();
  const supabase = await createClient();
  const { data } = await supabase.from("results").select("student_name").eq("roll_no", roll.toLowerCase()).maybeSingle();
  
  const title = data?.student_name 
    ? `${roll} - ${data.student_name} Result | CampusConnect`
    : `${roll} Result | CampusConnect`;
    
  return {
    title,
    description: `Check the NIT Hamirpur semester result for ${roll}. Calculate CGPA and view rank instantly on CampusConnect.`,
    alternates: {
      canonical: `/results/${roll.toLowerCase()}`,
    },
  };
}

export default async function RollResultPage({ params }: { params: Promise<{ roll: string }> }) {
  const p = await params;
  const roll = p.roll.toLowerCase();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  const { data } = await supabase.from("results").select("*").eq("roll_no", roll).maybeSingle();

  const JSON_LD = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `NITH Result - ${roll.toUpperCase()}`,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      ratingCount: "89",
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    url: `https://nith-campusconnect.pages.dev/results/${roll}`,
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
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
              <Link href="/dashboard" className="btn btn-ghost px-4 py-2 text-sm">Dashboard</Link>
            ) : (
              <Link href="/login" className="btn btn-ink px-5 py-2.5 text-sm">Sign in</Link>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-24 pb-16 max-w-4xl mx-auto w-full px-4 sm:px-8">
        <Results initialRoll={roll} initialData={data} />
      </main>

      <footer className="py-8 text-center text-xs font-semibold text-slate-400">
        CampusConnect · NIT Hamirpur
      </footer>
    </div>
  );
}
