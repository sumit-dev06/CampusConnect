import { Metadata } from "next";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import Logo from "@/components/Logo";
import Results, { type ResultRow } from "@/components/Results";
import SessionNav from "@/components/SessionNav";
import { createClient } from "@/lib/supabase/server";

const STATIC_ROLL_LIMIT = 500;
let staticRollsPromise: Promise<ResultRow[]> | null = null;

function getStaticRolls() {
  staticRollsPromise ??= (async () => {
    const supabase = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data } = await supabase
      .from("results")
      .select("roll_no, student_name, details, fetched_at")
      .order("fetched_at", { ascending: false })
      .limit(STATIC_ROLL_LIMIT);
    return (data ?? []) as ResultRow[];
  })().catch(() => []);
  return staticRollsPromise;
}

const staticRowByRoll = async (roll: string) => {
  const rows = await getStaticRolls();
  return rows.find((r) => r.roll_no === roll) ?? null;
};

export async function generateStaticParams() {
  const rows = await getStaticRolls();
  return rows.map((r) => ({ roll: r.roll_no }));
}

export async function generateMetadata({ params }: { params: Promise<{ roll: string }> }): Promise<Metadata> {
  const p = await params;
  const roll = p.roll.toUpperCase();
  const staticRow = await staticRowByRoll(roll.toLowerCase());
  let studentName: string | null = null;

  if (staticRow) {
    studentName = staticRow.student_name;
  } else {
    const supabase = await createClient();
    const { data } = await supabase.from("results").select("student_name").eq("roll_no", roll.toLowerCase()).maybeSingle();
    studentName = data?.student_name ?? null;
  }

  const title = studentName
    ? `${roll} - ${studentName} | NIT Hamirpur Result`
    : `${roll} | NIT Hamirpur Result`;

  return {
    title,
    description: `NIT Hamirpur (NITH) semester result for roll number ${roll}. View semester-wise grades, SGPI, CGPI and a target CG calculator on CampusConnect.`,
    openGraph: {
      title,
      description: `NIT Hamirpur semester result for roll number ${roll}. View semester-wise grades, SGPI and CGPI.`,
      type: "website",
      locale: "en_IN",
      url: `https://nith-campusconnect.pages.dev/results/${roll.toLowerCase()}`,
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
      title,
      description: `NIT Hamirpur semester result for roll number ${roll}.`,
      images: ["https://nith-campusconnect.pages.dev/og-image.png"],
    },
    alternates: {
      canonical: `/results/${roll.toLowerCase()}`,
    },
  };
}

export default async function RollResultPage({ params }: { params: Promise<{ roll: string }> }) {
  const p = await params;
  const roll = p.roll.toLowerCase();
  const staticRow = await staticRowByRoll(roll);

  let data: ResultRow | null = staticRow;
  if (!data) {
    const supabase = await createClient();
    const res = await supabase.from("results").select("*").eq("roll_no", roll).maybeSingle();
    data = res.data as ResultRow | null;
  }

  const JSON_LD = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `NITH Result - ${roll.toUpperCase()}`,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    description: `NIT Hamirpur semester result for roll number ${roll.toUpperCase()}, with SGPI, CGPI and a target CG calculator.`,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    provider: {
      "@type": "Organization",
      name: "CampusConnect NIT Hamirpur",
      url: "https://nith-campusconnect.pages.dev",
    },
    url: `https://nith-campusconnect.pages.dev/results/${roll}`,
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
      {
        "@type": "ListItem",
        position: 3,
        name: roll.toUpperCase(),
        item: `https://nith-campusconnect.pages.dev/results/${roll}`,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }} />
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
        <Results initialRoll={roll} initialData={data} />
      </main>

      <footer className="py-8 text-center text-xs font-semibold text-slate-400">
        CampusConnect · NIT Hamirpur
      </footer>
    </div>
  );
}
