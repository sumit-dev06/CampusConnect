"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Search,
  Plus,
  X,
  ImagePlus,
  Package,
  Mail,
  CheckCircle2,
  Trash2,
  Eye,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { MarketIllo } from "@/components/Illustrations";
import { deleteItemAsAdmin } from "@/app/actions/admin";

type Item = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  category: string | null;
  image_url: string | null;
  seller_id: string;
  status: string;
  created_at: string;
  profiles: { full_name: string | null; email: string; hostel: string | null } | null;
};

const CATEGORIES = [
  "All",
  "Lab Coat",
  "Mechanical Dress",
  "Stationery",
  "Cooler",
  "Books",
  "Electronics",
  "Furniture",
  "Sports",
  "Other",
];

export default function Marketplace({ isAdmin = false }: { isAdmin?: boolean }) {
  const supabase = createClient();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<Item | null>(null);
  const [myId, setMyId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: CATEGORIES[1],
    image: null as File | null,
    imagePreview: "",
  });

  useEffect(() => {
    let ignore = false;
    (async () => {
      const { data } = await supabase
        .from("items")
        .select("*, profiles(full_name, email, hostel)")
        .eq("status", "available")
        .order("created_at", { ascending: false });
      if (!ignore && data) setItems(data);
      if (!ignore) setLoading(false);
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
      if (e.key === "Escape") {
        setShowForm(false);
        setSelected(null);
      }
    };
    if (showForm || selected) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showForm, selected]);

  const [mode, setMode] = useState<"Listings" | "Requests">("Listings");

  const filtered = items.filter((item) => {
    const isRequest = item.category === "Request";
    if (mode === "Requests") {
      if (!isRequest) return false;
    } else {
      if (isRequest) return false;
      const inCategory = category === "All" || item.category === category;
      if (!inCategory) return false;
    }
    const inSearch = item.title.toLowerCase().includes(search.toLowerCase());
    return inSearch;
  });

  const pickImage = (file: File | null) => {
    if (!file) return;
    setForm({
      ...form,
      image: file,
      imagePreview: URL.createObjectURL(file),
    });
  };

  const loadItems = useCallback(async () => {
    const { data } = await supabase
      .from("items")
      .select("*, profiles(full_name, email, hostel)")
      .eq("status", "available")
      .order("created_at", { ascending: false });
    if (data) setItems(data);
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || (!form.image && form.category !== "Request")) {
      alert(form.category === "Request" ? "Title is required." : "Title and a photo are required.");
      return;
    }
    setUploading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    let imageUrl: string | null = null;
    if (form.image) {
      const ext = form.image.name.split(".").pop() || "jpg";
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("item-images")
        .upload(path, form.image);
      if (uploadError) {
        alert("Image upload failed: " + uploadError.message);
        setUploading(false);
        return;
      }
      imageUrl = supabase.storage.from("item-images").getPublicUrl(path).data.publicUrl;
    }

    const { error } = await supabase.from("items").insert({
      title: form.title,
      description: form.description || null,
      price: parseFloat(form.price) || 0,
      category: form.category,
      image_url: imageUrl,
      seller_id: user.id,
    });

    setUploading(false);
    if (error) {
      alert("Could not list item: " + error.message);
      return;
    }
    setForm({ title: "", description: "", price: "", category: CATEGORIES[1], image: null, imagePreview: "" });
    setShowForm(false);
    loadItems();
  };

  const handleSold = async (id: string) => {
    const { error } = await supabase.from("items").update({ status: "sold" }).eq("id", id);
    if (!error) loadItems();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this listing?")) return;
    let error: unknown = null;
    if (isAdmin) {
      try {
        await deleteItemAsAdmin(id);
      } catch (e: unknown) {
        error = e;
      }
    } else {
      const res = await supabase.from("items").delete().eq("id", id);
      error = res.error;
    }
    if (!error) {
      setSelected(null);
      loadItems();
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">Marketplace</h1>
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => setMode("Listings")}
                className={`px-4 py-1.5 text-sm font-bold rounded-md transition-all ${
                  mode === "Listings" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Listings
              </button>
              <button
                onClick={() => setMode("Requests")}
                className={`px-4 py-1.5 text-sm font-bold rounded-md transition-all ${
                  mode === "Requests" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Requests
              </button>
            </div>
          </div>
          <p className="text-slate-500 font-medium mt-1">Give &amp; take. Sell. Reuse. It&apos;s campus economics.</p>
        </div>
        <button onClick={() => {
          setForm({...form, category: mode === "Requests" ? "Request" : CATEGORIES[1]});
          setShowForm(true);
        }} className="btn btn-ink px-5 py-3">
          <Plus className="w-5 h-5" />
          {mode === "Requests" ? "Request an item" : "Post an item"}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative lg:flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={mode === "Requests" ? "Search requests..." : "Search lab coats, coolers..."}
            className="input pl-12"
          />
        </div>
        {mode === "Listings" && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  category === c
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-white/70 border border-slate-200/80 text-slate-500 hover:bg-white hover:text-slate-900"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-80 bg-white/50 animate-pulse rounded-2xl border border-slate-100" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 px-6 card rounded-3xl">
          <div className="w-40 mx-auto"><MarketIllo /></div>
          <p className="mt-5 font-bold text-slate-600">No items here yet.</p>
          <p className="text-sm text-slate-400 font-medium mt-1">Be the first to post something.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelected(item)}
              className="group card rounded-2xl overflow-hidden cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 flex flex-col"
            >
              <div className="h-48 bg-slate-100 relative overflow-hidden">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="w-12 h-12 text-slate-300" />
                  </div>
                )}
                {item.category === "Request" ? (
                  <span className="absolute top-3 left-3 chip bg-accent text-white shadow-sm">Requested</span>
                ) : item.price === 0 ? (
                  <span className="absolute top-3 left-3 chip bg-emerald-500 text-white shadow-sm">Free</span>
                ) : (
                  <span className="absolute top-3 left-3 chip bg-slate-900/80 backdrop-blur text-white shadow-sm">For sale</span>
                )}
                {item.category && item.category !== "Request" && (
                  <span className="absolute bottom-3 left-3 chip bg-white/85 backdrop-blur text-slate-700 shadow-sm">
                    {item.category}
                  </span>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-bold text-slate-900 truncate">{item.title}</h3>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  {item.profiles?.full_name?.split(" ")[0] ?? "Student"}
                  {item.profiles?.hostel ? ` · ${item.profiles.hostel}` : ""}
                </p>
                <div className="mt-auto pt-3 flex items-center justify-between">
                  <span className="text-xl font-bold text-slate-900">
                    {item.price === 0 ? "Free" : `₹${item.price}`}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-400 group-hover:text-accent transition-colors">
                    <Eye className="w-3.5 h-3.5" />
                    View
                  </span>
                </div>
              </div>
            </div>
          ))}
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
            aria-label="List an item"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl w-full max-w-lg p-7 shadow-lg border border-slate-200/70 max-h-[90vh] overflow-y-auto animate-scale-up"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display font-bold text-2xl text-slate-900">
                {form.category === "Request" ? "Request an item" : "List an item"}
              </h2>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Close" className="p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded-lg transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              onClick={() => fileRef.current?.click()}
              className="mb-5 h-44 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center cursor-pointer hover:border-accent hover:bg-accent-soft/40 transition-all overflow-hidden"
            >
              {form.imagePreview ? (
                <img src={form.imagePreview} alt="preview" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center px-4">
                  <span className="inline-flex w-12 h-12 rounded-xl bg-white text-slate-400 items-center justify-center mb-3 shadow-sm">
                    <ImagePlus className="w-6 h-6" />
                  </span>
                  <p className="text-sm font-bold text-slate-500">Add a photo</p>
                  <p className="text-xs text-slate-400 font-medium mt-1">
                    {form.category === "Request" ? "Optional, but helps to show what you mean" : "Required, show what you're giving"}
                  </p>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => pickImage(e.target.files?.[0] ?? null)}
            />

            <div className="space-y-4">
              <input
                required
                placeholder={form.category === "Request" ? "What do you need? (e.g. Mechanical Dress, Size M)" : "Item name (e.g. Mechanical Dress, Size M)"}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input"
              />
              <div className={form.category === "Request" ? "" : "grid grid-cols-2 gap-4"}>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder={form.category === "Request" ? "Price you're willing to pay (₹0 = looking for free)" : "Price (₹0 = free)"}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value.replace(/[^0-9]/g, '') })}
                  className="input"
                />
                {form.category !== "Request" && (
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input bg-white"
                  >
                    {CATEGORIES.slice(1).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                )}
              </div>
              <textarea
                placeholder={form.category === "Request" ? "Any specific details? Condition, size, etc." : "Describe it, condition, size, why you're giving it..."}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input min-h-[100px]"
              />
            </div>

            <button type="submit" disabled={uploading} className="btn btn-ink w-full py-3.5 mt-6">
              {uploading ? "Uploading photo..." : (form.category === "Request" ? "Post request" : "List item")}
            </button>
          </form>
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            className="bg-white rounded-3xl w-full max-w-4xl overflow-hidden shadow-lg flex flex-col md:flex-row max-h-[90vh] border border-slate-200/70 animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full md:w-1/2 bg-slate-50 flex items-center justify-center p-6 relative">
              {selected.image_url ? (
                <img src={selected.image_url} alt={selected.title} className="max-h-80 object-contain rounded-xl" />
              ) : (
                <Package className="w-24 h-24 text-slate-200" />
              )}
              {selected.price === 0 && (
                <span className="absolute top-4 left-4 chip bg-emerald-500 text-white">Free</span>
              )}
            </div>
            <div className="w-full md:w-1/2 p-7 overflow-y-auto">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="font-display font-bold text-2xl text-slate-900">{selected.title}</h2>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {selected.price === 0 ? "Free" : `₹${selected.price}`}
                  </p>
                </div>
                <button onClick={() => setSelected(null)} aria-label="Close" className="p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded-lg transition">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {selected.category && (
                <span className="inline-block mt-3 chip bg-slate-100 text-slate-600">{selected.category}</span>
              )}
              <div className="mt-5 bg-slate-50 border border-slate-100 p-4 rounded-xl text-sm text-slate-600 leading-relaxed font-medium">
                {selected.description || "No description provided."}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Posted by</p>
                  <p className="font-bold text-slate-900 text-sm mt-1">{selected.profiles?.full_name ?? "Student"}</p>
                  <p className="text-xs text-slate-400 font-semibold mt-1">{selected.profiles?.hostel ?? "NITH"}</p>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Posted</p>
                  <p className="font-bold text-slate-900 text-sm mt-1">
                    {new Date(selected.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                {selected.seller_id !== myId && !isAdmin ? (
                  <a
                    href={`mailto:${selected.profiles?.email}?subject=Interested in ${selected.title}&body=Hi! I saw your "${selected.title}" on CampusConnect and I'm interested.`}
                    className="btn btn-ink flex-1 py-3.5"
                  >
                    <Mail className="w-5 h-5" />
                    Contact seller
                  </a>
                ) : (
                  <>
                    {selected.seller_id === myId && (
                      <button onClick={() => handleSold(selected.id)} className="btn btn-emerald flex-1 py-3.5">
                        <CheckCircle2 className="w-5 h-5" />
                        Mark as sold
                      </button>
                    )}
                    <button onClick={() => handleDelete(selected.id)} className="btn btn-danger px-5 flex-1">
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
