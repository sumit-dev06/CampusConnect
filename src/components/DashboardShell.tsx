"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Terminal,
  Store,
  Compass,
  GraduationCap,
  Newspaper,
  Home,
  PanelLeftClose,
  Menu,
  X,
  Plus,
  LogOut,
  BadgeCheck,
  UserCircle,
  Shield,
  Building,
  AtSign,
} from "lucide-react";
import { isAdminEmail } from "@/lib/admin";
import { createClient } from "@/lib/supabase/client";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import TechCorner from "@/components/TechCorner";
import Marketplace from "@/components/Marketplace";
import LostFound from "@/components/LostFound";
import ProfileSection from "@/components/ProfileSection";
import NotificationsBell from "@/components/NotificationsBell";
import AdminDashboard from "@/components/AdminDashboard";
import Logo from "@/components/Logo";
import { CampusScene } from "@/components/Illustrations";

type Profile = {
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

const NAV = [
  { id: "home", icon: Home, label: "Home", href: "/" },
  { id: "tech", icon: Terminal, label: "Tech Corner" },
  { id: "market", icon: Store, label: "Marketplace" },
  { id: "lost-found", icon: Compass, label: "Lost & Found" },
  { id: "explore", icon: Building, label: "Explore NITH", href: "/explore" },
  { id: "results", icon: GraduationCap, label: "Results", href: "/results" },
  { id: "campus", icon: Newspaper, label: "College corner", href: "/campus" },
  { id: "profile", icon: UserCircle, label: "Profile" },
];

export default function DashboardShell({ profile: initialProfile }: { profile: Profile }) {
  const supabase = createClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState(initialProfile);
  const [activeTab, setActiveTab] = useState("tech");
  const [focusPostId, setFocusPostId] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);

  // Username popup states
  const [showUsernamePopup, setShowUsernamePopup] = useState(false);
  const [usernameInput, setUsernameInput] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [savingUsername, setSavingUsername] = useState(false);

  useEffect(() => {
    if (!initialProfile.username && !sessionStorage.getItem("cc-username-dismissed")) {
      setShowUsernamePopup(true);
    }
  }, [initialProfile.username]);

  const handleDismissUsername = () => {
    sessionStorage.setItem("cc-username-dismissed", "true");
    setShowUsernamePopup(false);
  };

  const handleSaveUsername = async () => {
    const usernameRegex = /^[a-z0-9_]{3,20}$/i;
    if (!usernameRegex.test(usernameInput.trim())) {
      setUsernameError("Username must be 3-20 characters long and contain only letters, numbers, and underscores.");
      return;
    }
    setSavingUsername(true);
    setUsernameError("");
    const uname = usernameInput.trim().toLowerCase();
    
    const { data: existingUser } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", uname)
      .neq("id", profile.id)
      .maybeSingle();
      
    if (existingUser) {
      setUsernameError("This username is already taken. Please choose another one.");
      setSavingUsername(false);
      return;
    }
    
    const { error } = await supabase
      .from("profiles")
      .update({ username: uname })
      .eq("id", profile.id);
      
    if (error) {
      setUsernameError("Could not save username. Please try again.");
      setSavingUsername(false);
      return;
    }
    
    setProfile({ ...profile, username: uname });
    setShowUsernamePopup(false);
    setSavingUsername(false);
  };

  useEffect(() => {
    const t = setTimeout(() => setShowWelcome(false), 3000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const tab = searchParams.get("tab");
      const post = searchParams.get("post");
      if (!cancelled) {
        if (tab) setActiveTab(tab);
        setFocusPostId(post);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsMobile(true);
        setSidebarOpen(false);
      } else {
        setIsMobile(false);
        setSidebarOpen(true);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSidebarOpen((open) => (isMobile ? false : open));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMobile]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/");
  };

  const initials =
    profile.full_name
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ?? "U";

  const isAdmin = isAdminEmail(profile.email) || profile.role === "admin";
  const navList = isAdmin ? [...NAV, { id: "admin", icon: Shield, label: "Admin" }] : NAV;
  const activeNav = navList.find((n) => n.id === activeTab) ?? navList[1];

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-screen w-full overflow-hidden font-sans text-slate-900">
      {isMobile && sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={`
          flex flex-col border-r border-slate-200/70 z-50 transition-all duration-300 ease-in-out bg-white/80 backdrop-blur-xl
          ${isMobile ? "fixed inset-y-0 left-0 h-full w-72 shadow-xl" : "relative h-full"}
          ${isMobile && !sidebarOpen ? "-translate-x-full" : "translate-x-0"}
          ${!isMobile ? (sidebarOpen ? "w-72" : "w-0 overflow-hidden border-none") : ""}
        `}
      >
        <div className="flex items-center justify-between h-16 px-5 min-w-[16rem] shrink-0">
          <Logo />
          {isMobile && (
            <button
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 min-w-[16rem]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">Explore</p>
          {navList.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => (item.href ? router.push(item.href) : setActiveTab(item.id))}
                aria-current={active ? "page" : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all duration-200 text-sm ${
                  active
                    ? "bg-white shadow-sm text-accent font-bold"
                    : "text-slate-500 font-semibold hover:bg-white/60 hover:text-slate-900"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {item.label}
              </button>
            );
          })}

          <div className="pt-5 min-w-[16rem]">
            <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4">
              <div className="flex items-center gap-2">
                <BadgeCheck className="w-4 h-4 text-accent" />
                <p className="text-sm font-bold text-slate-900">
                  {profile.roll_no?.toUpperCase() ?? "Add your roll no"}
                </p>
                {isAdmin && (
                  <span className="text-[9px] font-bold bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded-full uppercase tracking-wider ml-auto">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-[11px] font-semibold text-slate-400 mt-1 ml-6">
                {profile.hostel ?? "NIT Hamirpur"}
              </p>
            </div>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-200/70 min-w-[16rem] space-y-2">
          <button onClick={() => setActiveTab("market")} className="btn btn-ink w-full py-3.5">
            <Plus className="w-5 h-5" />
            Sell an item
          </button>
          <button onClick={handleLogout} className="btn btn-ghost w-full py-2.5 text-sm text-slate-500">
            <LogOut className="w-4 h-4" />
            Log out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        <header className="h-16 bg-white/70 border-b border-slate-200/70 flex items-center justify-between px-4 sm:px-6 shrink-0 z-30 gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
              className="p-2.5 text-slate-500 hover:bg-slate-100 rounded-lg transition"
            >
              {!isMobile && sidebarOpen ? (
                <PanelLeftClose className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
            <div className="hidden sm:block min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{activeNav.label}</p>
              <p className="font-bold text-slate-900 truncate">Hey, {profile.full_name?.split(" ")[0] ?? "there"}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <NotificationsBell />
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Open profile menu"
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold cursor-pointer shadow-sm bg-accent overflow-hidden hover:opacity-90 transition"
              >
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials
                )}
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 mt-3 w-64 bg-white/95 backdrop-blur-xl rounded-2xl shadow-lg border border-slate-200/80 p-5 z-50 animate-fade-in-up">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-11 h-11 rounded-full bg-accent text-white flex items-center justify-center font-bold overflow-hidden shrink-0">
                        {profile.avatar_url ? (
                          <img
                            src={profile.avatar_url}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          initials
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 text-sm truncate flex items-center gap-1.5">
                          {profile.full_name ?? "Student"}
                          {profile.username && <span className="text-slate-400 font-semibold"> @{profile.username}</span>}
                          {isAdmin && (
                            <span className="text-[9px] font-bold bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                              Admin
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-400 font-semibold truncate">{profile.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        setActiveTab("profile");
                      }}
                      className="w-full text-left mb-3 btn btn-ghost px-4 py-2.5 text-sm"
                    >
                      <UserCircle className="w-4 h-4" />
                      Edit profile
                    </button>
                    <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl mb-4 text-xs space-y-1.5">
                      <p className="flex justify-between">
                        <span className="font-semibold text-slate-400 uppercase text-[10px]">Roll no</span>
                        <span className="font-bold text-slate-900">{profile.roll_no?.toUpperCase() ?? "Not set"}</span>
                      </p>
                      <p className="flex justify-between">
                        <span className="font-semibold text-slate-400 uppercase text-[10px]">Hostel</span>
                        <span className="font-bold text-slate-900">{profile.hostel ?? "Not set"}</span>
                      </p>
                    </div>
                    <button onClick={handleLogout} className="btn btn-danger w-full py-2.5 text-sm">
                      <LogOut className="w-4 h-4" />
                      Log out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          <AnimatePresence>
            {showWelcome && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: "auto", marginBottom: 24 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                className="card rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-6 overflow-hidden"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
                    {activeNav.id === "home" ? "Dashboard" : activeNav.label}
                  </p>
                  <h2 className="mt-1 font-display font-bold text-xl sm:text-2xl text-slate-900 tracking-tight truncate">
                    Hey {profile.full_name?.split(" ")[0] ?? "there"}, welcome back
                  </h2>
                  <p className="mt-1.5 text-sm font-semibold text-slate-400">
                    {profile.roll_no?.toUpperCase() ?? "Roll not set"} · {profile.hostel ?? "NIT Hamirpur"}
                  </p>
                </div>
                <div className="hidden md:block w-44 shrink-0 -rotate-2">
                  <CampusScene />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === "tech" && <TechCorner initialPostId={focusPostId} isAdmin={isAdmin} profile={profile} />}
              {activeTab === "market" && <Marketplace isAdmin={isAdmin} />}
              {activeTab === "lost-found" && <LostFound isAdmin={isAdmin} />}
              {activeTab === "profile" && <ProfileSection profile={profile} onChange={setProfile} isAdmin={isAdmin} />}
              {activeTab === "admin" && isAdmin && <AdminDashboard />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      </div>

      {showUsernamePopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" onClick={handleDismissUsername}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden p-7 sm:p-8 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={handleDismissUsername}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex justify-center mb-5">
              <div className="w-12 h-12 bg-accent-soft rounded-full flex items-center justify-center">
                <AtSign className="w-6 h-6 text-accent" />
              </div>
            </div>
            <h2 className="font-display font-bold text-2xl text-slate-900 text-center">Pick a username</h2>
            <p className="text-center text-sm text-slate-500 mt-2 font-medium">
              This is how people in the community will recognize you. It's required if you want to post in the Tech Corner.
            </p>
            
            {usernameError && (
              <div className="mt-4 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-semibold rounded-xl p-3">
                {usernameError}
              </div>
            )}
            
            <div className="mt-5 space-y-4">
              <div>
                <label className="field-label">Username <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="e.g. awesome_student"
                    className="input pl-11"
                  />
                </div>
              </div>
              <button 
                onClick={handleSaveUsername} 
                disabled={savingUsername || !usernameInput.trim()}
                className="btn btn-ink w-full py-3.5"
              >
                {savingUsername ? "Saving..." : "Set username"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </MotionConfig>
  );
}