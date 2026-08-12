import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import Logo from "@/components/Logo";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Privacy policy | CampusConnect NITH",
  description:
    "What CampusConnect collects, who can see it, and how to delete your data.",
};

export default async function PrivacyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/75 backdrop-blur-xl border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link href="/" aria-label="CampusConnect home">
            <Logo />
          </Link>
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
      </nav>

      <main className="flex-1 pt-24 pb-16 max-w-2xl mx-auto w-full px-4 sm:px-8">
        <div className="mb-8 flex items-center gap-3">
          <span className="inline-flex w-11 h-11 rounded-2xl bg-accent-soft text-accent items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">
              Privacy policy
            </h1>
            <p className="text-slate-500 font-medium mt-1">
              What CampusConnect collects and how it is used.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <section className="card rounded-2xl p-6">
            <h2 className="font-display font-bold text-lg text-slate-900">What we collect</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 font-medium leading-relaxed list-disc pl-5">
              <li>Your Google account name, email and avatar, used to create your account.</li>
              <li>Your roll number and hostel, entered during onboarding to confirm you are a student.</li>
              <li>Your phone number only if you choose to add one.</li>
              <li>Whatever you post: items, lost or found reports, tech posts, comments and votes.</li>
            </ul>
          </section>

          <section className="card rounded-2xl p-6">
            <h2 className="font-display font-bold text-lg text-slate-900">Who can see it</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 font-medium leading-relaxed list-disc pl-5">
              <li>Signed-in students see your name or chosen username, hostel, roll number and social links on what you post.</li>
              <li>Results and college corner pages are public, like the originals they mirror.</li>
              <li>Marketplace and lost &amp; found posts are visible to anyone on campus who has signed in.</li>
              <li>Your email is never shown publicly. Contact happens inside the app.</li>
            </ul>
          </section>

          <section className="card rounded-2xl p-6">
            <h2 className="font-display font-bold text-lg text-slate-900">Storage and cookies</h2>
            <p className="mt-3 text-sm text-slate-600 font-medium leading-relaxed">
              Data lives on Supabase, a hosted Postgres database. Sessions last 30 days and use
              encrypted cookies. We do not sell data and we do not show ads.
            </p>
          </section>

          <section className="card rounded-2xl p-6">
            <h2 className="font-display font-bold text-lg text-slate-900">Deleting your data</h2>
            <p className="mt-3 text-sm text-slate-600 font-medium leading-relaxed">
              Write to campusconnect.nith@gmail.com from your NITH Google account and we delete
              your profile and your posts.
            </p>
          </section>
        </div>
      </main>

      <footer className="py-8 text-center text-xs font-semibold text-slate-400">
        CampusConnect · NIT Hamirpur
      </footer>
    </div>
  );
}