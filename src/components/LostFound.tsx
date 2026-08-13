"use client";

import { useCallback, useEffect, useState } from "react";
import {
  PackageSearch,
  PackageCheck,
  Laptop,
  Smartphone,
  KeyRound,
  IdCard,
  Wallet,
  BookOpen,
  CupSoda,
  CircleHelp,
  MapPin,
  Mail,
  CheckCircle2,
  X,
  Plus,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { LostFoundIllo } from "@/components/Illustrations";
import { deleteReportAsAdmin } from "@/app/actions/admin";

type Report = {
  id: string;
  type: "lost" | "found";
  title: string;
  location: string | null;
  category: string | null;
  description: string | null;
  contact: string | null;
  reporter_id: string;
  status: string;
  created_at: string;
  profiles: { full_name: string | null; email: string } | null;
};

const CATEGORIES = [
  { id: "tech", label: "Electronics", icon: Laptop },
  { id: "phone", label: "Phone", icon: Smartphone },
  { id: "keys", label: "Keys", icon: KeyRound },
  { id: "id", label: "ID Card", icon: IdCard },
  { id: "wallet", label: "Wallet", icon: Wallet },
  { id: "book", label: "Book/Notes", icon: BookOpen },
  { id: "bottle", label: "Bottle", icon: CupSoda },
  { id: "other", label: "Other", icon: CircleHelp },
];

export default function LostFound({ isAdmin = false }: { isAdmin?: boolean }) {
  const supabase = createClient();
  const [tab, setTab] = useState<"lost" | "found">("lost");
  const [reports, setReports] = useState<Report[]>([]);
  const [myId, setMyId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    location: "",
    category: CATEGORIES[0],
    description: "",
    contact: "",
  });

  const loadReports = useCallback(async () => {
    const { data } = await supabase
      .from("lost_found")
      .select("*, profiles(full_name, email)")
      .eq("status", "open")
      .order("created_at", { ascending: false });
    if (data) setReports(data);
  }, [supabase]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      const { data } = await supabase
        .from("lost_found")
        .select("*, profiles(full_name, email)")
        .eq("status", "open")
        .order("created_at", { ascending: false });
      if (!ignore && data) setReports(data);
    })();
    supabase.auth.getUser().then(({ data }) => {
      if (!ignore) setMyId(data.user?.id ?? null);
    });
    return () => {
      ignore = true;
    };
  }, [supabase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowForm(false);
    };
    if (showForm) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showForm]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.location) {
      alert("Title and location are required.");
      return;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("lost_found").insert({
      type: tab,
      title: form.title,
      location: form.location,
      category: form.category.label,
      description: form.description || null,
      contact: form.contact || null,
      reporter_id: user.id,
    });

    if (error) {
      alert("Could not post: " + error.message);
      return;
    }
    setForm({ title: "", location: "", category: CATEGORIES[0], description: "", contact: "" });
    setShowForm(false);
    loadReports();
  };

  const handleResolve = async (id: string) => {
    const { error } = await supabase.from("lost_found").update({ status: "resolved" }).eq("id", id);
    if (!error) loadReports();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this report?")) return;
    let error: string | null = null;
    if (isAdmin) {
      try {
        await deleteReportAsAdmin(id);
      } catch (e: string | null) {
        error = e;
      }
    } else {
      const res = await supabase.from("lost_found").delete().eq("id", id);
      error = res.error;
    }
    if (!error) loadReports();
  };

  const filtered = reports.filter((r) => r.type === tab);
  const isLost = tab === "lost";

  return (
    <div className="flex flex-col gap-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">Lost & Found</h1>
          <p className="text-slate-500 font-medium mt-1">Lost it? Found it? Post it here.</p>
        </div>
        <div className="flex gap-3">
          <div className="flex bg-white/70 border border-slate-200/70 p-1 rounded-xl shadow-sm">
            <button
              onClick={() => setTab("lost")}
              className={`px-5 py-2.5 rounded-lg font-bold text-sm transition-all flex items-center gap-2 ${
                tab === "lost" ? "bg-white text-rose-600 shadow-sm" : "text-slate-500 hover:text-rose-600"
              }`}
            >
              <PackageSearch className="w-4 h-4" />
              Lost
            </button>
            <button
              onClick={() => setTab("found")}
              className={`px-5 py-2.5 rounded-lg font-bold text-sm transition-all flex items-center gap-2 ${
                tab === "found" ? "bg-white text-teal-600 shadow-sm" : "text-slate-500 hover:text-teal-600"
              }`}
            >
              <PackageCheck className="w-4 h-4" />
              Found
            </button>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className={`btn px-4 py-2.5 ${isLost ? "btn-rose" : "btn-teal"}`}
          >
            <Plus className="w-4 h-4" />
            Report
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 px-6 card rounded-3xl">
          <div className="w-40 mx-auto"><LostFoundIllo /></div>
          <p className="mt-5 font-bold text-slate-600">No {tab} reports right now.</p>
          <p className="text-sm text-slate-400 font-medium mt-1">Check back soon, or be the first to post.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((report) => {
            const CatIcon =
              CATEGORIES.find((c) => c.label === report.category)?.icon ?? CircleHelp;
            return (
              <div key={report.id} className="card card-hover p-6 flex flex-col">
                <div className="flex items-start gap-4 mb-4">
                  <span
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                      isLost ? "bg-rose-50 text-rose-500" : "bg-teal-50 text-teal-600"
                    }`}
                  >
                    <CatIcon className="w-6 h-6" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-800 truncate">{report.title}</h3>
                    <p className="text-xs font-semibold text-slate-400 mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {report.location}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/80 border border-slate-100 p-4 rounded-xl min-h-[70px] line-clamp-3">
                  {report.description || "No description provided."}
                </p>

                <div className="mt-auto pt-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {report.profiles?.full_name?.split(" ")[0] ?? "Student"} ·{" "}
                    {new Date(report.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="mt-3 flex gap-2">
                  {report.reporter_id !== myId && !isAdmin ? (
                    <a
                      href={`mailto:${report.profiles?.email}?subject=${tab === "lost" ? "Found" : "Lost"}: ${report.title}&body=Hi! I saw your ${tab === "lost" ? "lost" : "found"} item report about "${report.title}" on CampusConnect.`}
                      className={`btn flex-1 py-2.5 text-sm ${isLost ? "btn-rose" : "btn-teal"}`}
                    >
                      <Mail className="w-4 h-4" />
                      Contact
                    </a>
                  ) : (
                    <>
                      {report.reporter_id === myId && (
                        <button
                          onClick={() => handleResolve(report.id)}
                          className="btn btn-emerald flex-1 py-2.5 text-sm"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Mark resolved
                        </button>
                      )}
                      {(report.reporter_id === myId || isAdmin) && (
                        <button
                          onClick={() => handleDelete(report.id)}
                          className="btn btn-danger px-3 py-2.5"
                          aria-label="Delete report"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          onClick={() => setShowForm(false)}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-label={isLost ? "Report a lost item" : "Report a found item"}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl w-full max-w-lg p-7 shadow-lg border border-slate-200/70 max-h-[90vh] overflow-y-auto animate-scale-up"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display font-bold text-2xl text-slate-900">
                {isLost ? "Report lost item" : "Report found item"}
              </h2>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Close" className="p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded-lg transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <label className="field-label mb-3">Select category</label>
            <div className="flex gap-2.5 overflow-x-auto pb-4">
              {CATEGORIES.map((cat) => {
                const CatIcon = cat.icon;
                const active = form.category.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setForm({ ...form, category: cat })}
                    className={`flex flex-col items-center justify-center w-20 h-20 rounded-2xl border-2 shrink-0 transition-all ${
                      active
                        ? "bg-accent-soft border-accent shadow-sm"
                        : "border-slate-100 bg-white hover:border-slate-300"
                    }`}
                  >
                    <CatIcon className={`w-5 h-5 mb-1.5 ${active ? "text-accent" : "text-slate-400"}`} />
                    <span className={`text-[9px] font-bold ${active ? "text-accent" : "text-slate-400"}`}>
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Item name"
                  className="input"
                />
                <input
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Location"
                  className="input"
                />
              </div>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Description..."
                className="input min-h-[100px]"
              />
              <input
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                placeholder="Your contact number (optional)"
                className="input"
              />
            </div>

            <button type="submit" className={`btn w-full py-3.5 mt-6 text-base ${isLost ? "btn-rose" : "btn-teal"}`}>
              Post alert
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
