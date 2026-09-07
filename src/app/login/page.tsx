"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { User, GraduationCap, Building2, Phone, AtSign } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Logo from "@/components/Logo";

const HOSTELS = [
  "Satpura Hostel",
  "Himgiri Hostel",
  "Kailash Hostel",
  "Mani Mahesh Hostel",
  "Neelkanth Hostel",
  "Parvati Hostel",
  "Ambika Hostel",
  "Udaygiri Hostel",
  "Dhauladhar Hostel",
  "Vindhyachal Hostel",
  "Himadri Hostel",
];

type GoogleUser = {
  email: string;
  full_name: string;
  avatar_url: string;
};



function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState(searchParams.get("error"));
  const [googleUser, setGoogleUser] = useState<GoogleUser | null>(null);
  const showOnboarding = searchParams.get("onboard") === "true";
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    rollNo: "",
    hostel: HOSTELS[0],
    phone: "",
  });

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        if (showOnboarding) {
          router.replace("/login");
          return;
        }
        setLoading(false);
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("roll_no, hostel, username")
        .eq("id", user.id)
        .maybeSingle();
      if (profile?.roll_no && profile?.hostel && profile?.username) {
        router.replace("/dashboard");
        return;
      }
      if (!showOnboarding) {
        router.replace("/login?onboard=true");
        return;
      }
      setGoogleUser({
        email: user.email ?? "",
        full_name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? "",
        avatar_url: user.user_metadata?.avatar_url ?? user.user_metadata?.picture ?? "",
      });
      setLoading(false);
    });
  }, [router, showOnboarding]);

  const handleGoogleAuth = async () => {
    setSigningIn(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError("Could not start Google sign-in. Is the Google provider enabled in Supabase?");
      setSigningIn(false);
    }
  };

  const handleOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.rollNo || !formData.hostel || !formData.username) return;

    const rollNoRegex = /^\d{2}[BDbd][A-Za-z]{2}\d{3}$/;
    if (!rollNoRegex.test(formData.rollNo.trim())) {
      setError("Invalid roll number format. Expected format: Year + B/D + Branch + Roll (e.g., 25BEC102)");
      return;
    }
    
    const usernameRegex = /^[a-z0-9_]{3,20}$/i;
    if (!usernameRegex.test(formData.username.trim())) {
      setError("Username must be 3-20 characters long and contain only letters, numbers, and underscores.");
      return;
    }

    setSaving(true);
    setError(null);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      setError("Session expired. Please sign in with Google again.");
      router.replace("/login");
      return;
    }
    
    const uname = formData.username.trim().toLowerCase();
    const { data: existingUser } = await supabase
      .from("profiles")
      .select("id")
      .ilike("username", uname)
      .neq("id", user.id)
      .maybeSingle();
      
    if (existingUser) {
      setError("This username is already taken. Please choose another one.");
      setSaving(false);
      return;
    }
    const { error } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        email: user.email ?? googleUser?.email ?? "",
        full_name: formData.fullName.trim() || googleUser?.full_name || null,
        username: formData.username.trim().toLowerCase() || null,
        roll_no: formData.rollNo.toLowerCase(),
        hostel: formData.hostel,
        phone: formData.phone.trim() || null,
        ...(googleUser?.avatar_url ? { avatar_url: googleUser.avatar_url } : {}),
      },
      { onConflict: "id" }
    );
    setSaving(false);
    if (error) {
      setError("Could not save your details.");
      return;
    }
    router.replace("/dashboard");
  };

  if (loading && !showOnboarding) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-9 w-9 border-[3px] border-accent border-t-transparent rounded-full" />
      </div>
    );
  }

  const errorBanner = error && (
    <div className="mb-5 bg-rose-50 border border-rose-100 text-rose-600 text-sm font-semibold rounded-xl p-3">
      {error}
    </div>
  );

  const topLabels: Record<string, string> = {
    fullName: "Full name",
    username: "Username",
    rollNo: "Roll number",
    hostel: "Hostel",
    phone: "Phone number (optional)",
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md card rounded-3xl overflow-hidden animate-fade-in-up shadow-lg">
        <div className="p-7 sm:p-8 min-w-0">
            <div className="flex justify-center mb-6">
              <Logo size="lg" />
            </div>

            {showOnboarding ? (
              <>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight text-center">
                  One last step
                </h1>
                <p className="mt-2 text-sm text-slate-500 font-medium text-center">
                  {googleUser?.full_name ? `Welcome, ${googleUser.full_name.split(" ")[0]}. ` : ""}
                  Your campus details verify you as a student.
                </p>
                {errorBanner}
                <form onSubmit={handleOnboarding} className="mt-6 space-y-4">
                  <div>
                    <label className="field-label">{topLabels.fullName}</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
                      <input
                        value={formData.fullName || googleUser?.full_name || ""}
                        placeholder="Your full name"
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="input pl-11"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="field-label">
                      {topLabels.username} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
                      <input
                        required
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        placeholder="pick a handle"
                        className="input pl-11"
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] font-semibold text-slate-400">
                      This is what people in the community see instead of your real name.
                    </p>
                  </div>
                  <div>
                    <label className="field-label">
                      {topLabels.rollNo} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
                      <input
                        required
                        placeholder="e.g. 25bec102"
                        value={formData.rollNo}
                        maxLength={8}
                        pattern="[0-9]{2}[BbDd][A-Za-z]{2}[0-9]{3}"
                        title="Expected format: Year + B/D + Branch + Roll (e.g., 25BEC102)"
                        onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                        className="input pl-11 uppercase font-bold tracking-wide"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="field-label">
                      {topLabels.hostel} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
                      <select
                        value={formData.hostel}
                        onChange={(e) => setFormData({ ...formData, hostel: e.target.value })}
                        className="input bg-white pl-11"
                      >
                        {HOSTELS.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="field-label">{topLabels.phone}</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
                      <input
                        placeholder="+91..."
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="input pl-11"
                      />
                    </div>
                  </div>
                  <button type="submit" disabled={saving || loading} className="btn btn-ink w-full py-3.5 mt-2">
                    {saving ? "Saving..." : "Save and continue"}
                  </button>
                </form>
              </>
            ) : (
              <>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight text-center">
                  Welcome to CampusConnect
                </h1>
                <p className="mt-2 text-sm text-slate-500 font-medium text-center">
                  Sign in with your NITH Google account.
                </p>
                {errorBanner}

                <div className="space-y-4 mt-8">
                  <button
                    onClick={handleGoogleAuth}
                    disabled={signingIn}
                    className="w-full group flex items-center justify-center gap-3 bg-white border-2 border-slate-200 p-4 rounded-xl hover:border-accent hover:bg-accent-soft/40 transition-all duration-200 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:bg-white"
                  >
                    {signingIn ? (
                      <span className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <svg className="w-5 h-5" viewBox="0 0 48 48">
                          <path
                            fill="#FFC107"
                            d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
                          />
                          <path
                            fill="#FF3D00"
                            d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
                          />
                          <path
                            fill="#4CAF50"
                            d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
                          />
                          <path
                            fill="#1976D2"
                            d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571.001-.001.002-.001.003-.002l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
                          />
                        </svg>
                        <span className="font-bold text-slate-700 group-hover:text-accent transition">
                          {signingIn ? "Signing you in..." : "Continue with Google"}
                        </span>
                      </>
                    )}
                  </button>
                  <p className="text-center text-[11px] font-medium text-slate-400 px-4">
                    By continuing, you agree to CampusConnect&apos;s{" "}
                    <a href="/privacy" className="text-accent hover:underline">
                      privacy policy
                    </a>
                    .
                  </p>
                </div>

                <p className="text-center text-xs text-slate-400 mt-6 font-medium">
                  Google account plus a roll number. Only NITH students get in.
                </p>
              </>
            )}
          </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}