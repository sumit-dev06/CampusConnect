"use client";

import { useEffect, useState } from "react";
import {
  User,
  AtSign,
  GraduationCap,
  Building2,
  Phone,
  Mail,
  GitBranch,
  Link2,
  Code2,
  Terminal,
  Globe,
  CheckCircle2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type ProfileData = {
  id: string;
  email: string;
  full_name: string | null;
  username: string | null;
  roll_no: string | null;
  hostel: string | null;
  phone: string | null;
  avatar_url: string | null;
  socials: Record<string, string>;
  role?: string | null;
};

const SOCIAL_FIELDS: { key: string; label: string; icon: typeof Link2; placeholder: string }[] = [
  { key: "github", label: "GitHub", icon: GitBranch, placeholder: "username" },
  { key: "linkedin", label: "LinkedIn", icon: Link2, placeholder: "username or full URL" },
  { key: "leetcode", label: "LeetCode", icon: Code2, placeholder: "username" },
  { key: "codeforces", label: "Codeforces", icon: Terminal, placeholder: "handle" },
  { key: "website", label: "Website", icon: Globe, placeholder: "https://" },
];

const USERNAME_RE = /^[a-z0-9_]{3,20}$/i;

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

export default function ProfileSection({
  profile,
  onChange,
  isAdmin = false,
}: {
  profile: ProfileData;
  onChange: (p: ProfileData) => void;
  isAdmin?: boolean;
}) {
  const supabase = createClient();
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [username, setUsername] = useState(profile.username ?? "");
  const [hostel, setHostel] = useState(profile.hostel ?? HOSTELS[0]);
  const [socials, setSocials] = useState<Record<string, string>>(profile.socials ?? {});
  const [usernameTaken, setUsernameTaken] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const name = username.trim().toLowerCase();
    let active = true;
    const t = setTimeout(async () => {
      if (!name || name === (profile.username ?? "").toLowerCase() || !USERNAME_RE.test(username.trim())) {
        if (active) setUsernameTaken(false);
        return;
      }
      const { data } = await supabase
        .from("profiles")
        .select("id")
        .ilike("username", name)
        .neq("id", profile.id)
        .maybeSingle();
      if (active) setUsernameTaken(!!data);
    }, name ? 350 : 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [username, profile.id, profile.username, supabase]);

  const usernameValid = !username.trim() || USERNAME_RE.test(username.trim());
  const canSave = fullName.trim().length > 0 && usernameValid && !usernameTaken;

  const handleSave = async () => {
    if (!canSave) {
      if (fullName.trim().length === 0) {
        alert("Display name is required.");
      } else if (!usernameValid) {
        alert("Username must be 3-20 characters long and contain only letters, numbers, and underscores.");
      } else if (usernameTaken) {
        alert("That username is already taken.");
      }
      return;
    }
    setSaving(true);
    setSaved(false);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim() || null,
        username: username.trim().toLowerCase() || null,
        hostel,
        socials,
      })
      .eq("id", profile.id);
    setSaving(false);
    if (error) {
      alert("Error saving profile: " + error.message);
      return;
    }
    setSaved(true);
    onChange({ ...profile, full_name: fullName.trim() || null, username: username.trim().toLowerCase() || null, hostel, socials });
    setTimeout(() => setSaved(false), 2500);
  };

  const initials =
    (fullName || profile.full_name)
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ?? "U";

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full pb-20">
      <div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">Profile</h1>
        <p className="text-slate-500 font-medium mt-1">Your identity on CampusConnect. Change your display name, pick a username, add your links.</p>
      </div>

      <div className="card rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-accent text-white flex items-center justify-center font-bold text-lg overflow-hidden shrink-0">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            ) : (
              initials
            )}
          </div>
          <div className="min-w-0">
            <p className="font-display font-bold text-lg text-slate-900 tracking-tight truncate flex items-center gap-2">
              {fullName || "Student"}
              {username.trim() && <span className="text-slate-400 font-semibold"> @{username.trim().toLowerCase()}</span>}
              {isAdmin && (
                <span className="text-[10px] font-bold bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Admin
                </span>
              )}
            </p>
            <p className="text-sm text-slate-400 font-semibold truncate">{profile.email}</p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label className="field-label">Display name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
                className="input pl-11"
              />
            </div>
          </div>

          <div>
            <label className="field-label">Username (optional)</label>
            <div className="relative">
              <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="pick a handle"
                className="input pl-11"
              />
            </div>
            {username.trim() && (
              <p className={`mt-1.5 text-[11px] font-semibold ${usernameTaken ? "text-rose-500" : "text-slate-400"}`}>
                {usernameTaken
                  ? "That username is taken."
                  : usernameValid
                    ? "People in the community see this instead of your real name."
                    : "3-20 characters: letters, numbers, underscore."}
              </p>
            )}
          </div>
          <div>
            <label className="field-label">Hostel</label>
            <div className="relative">
              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
              <select
                value={hostel}
                onChange={(e) => setHostel(e.target.value)}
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
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { icon: GraduationCap, label: "Roll number", value: profile.roll_no?.toUpperCase() },
            { icon: Phone, label: "Phone", value: profile.phone },
            { icon: Mail, label: "Email", value: profile.email },
          ].map((row) => {
            const Icon = row.icon;
            return (
              <div key={row.label} className="flex items-center gap-3 bg-slate-50/80 border border-slate-100 rounded-xl p-3.5">
                <Icon className="w-4 h-4 text-slate-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{row.label}</p>
                  <p className="text-sm font-bold text-slate-700 truncate">{row.value ?? "Not set"}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card rounded-3xl p-6 sm:p-8">
        <h2 className="font-display font-bold text-lg text-slate-900 tracking-tight">Your links</h2>
        <p className="mt-1 text-sm text-slate-500 font-medium">
          Shown next to your name on posts, so people who share your interests can find you.
        </p>
        <div className="mt-5 space-y-3">
          {SOCIAL_FIELDS.map((field) => {
            const Icon = field.icon;
            return (
              <div key={field.key} className="flex items-center gap-3">
                <Icon className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                <span className="w-24 text-sm font-bold text-slate-700 shrink-0">{field.label}</span>
                <input
                  value={socials[field.key] ?? ""}
                  onChange={(e) => setSocials({ ...socials, [field.key]: e.target.value.trim() })}
                  placeholder={field.placeholder}
                  className="input flex-1 py-2.5 text-sm"
                />
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[11px] font-semibold text-slate-400">
          Paste a full URL or just your username. Links open in a new tab, visible only to signed-in students.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={handleSave} disabled={saving} className="btn btn-ink px-7 py-3">
          {saving ? "Saving..." : "Save changes"}
        </button>
        {saved && (
          <span className="flex items-center gap-1.5 text-sm font-bold text-emerald-600 animate-fade-in-up">
            <CheckCircle2 className="w-4 h-4" />
            Saved
          </span>
        )}
        {!canSave && fullName.trim().length === 0 && (
          <span className="text-sm font-semibold text-rose-500">Display name is required.</span>
        )}
      </div>
    </div>
  );
}