"use client";

import { useEffect, useState } from "react";
import { X, MessageSquare, Rocket, Users, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { PostType } from "@/components/TechCorner";

const TYPE_META: Record<PostType, { label: string; hint: string; icon: typeof MessageSquare }> = {
  discussion: {
    label: "Discussion",
    hint: "Thoughts, questions, opinions. Free-form tech talk.",
    icon: MessageSquare,
  },
  build: {
    label: "Build log",
    hint: "Show what you are building: project, hackathon idea, anything.",
    icon: Rocket,
  },
  collab: {
    label: "Collab request",
    hint: "Find teammates for GSoC, hackathons, DSA groups, side projects.",
    icon: Users,
  },
};

const PRESET_TAGS = [
  "web dev",
  "ML",
  "competitive programming",
  "DSA",
  "hardware",
  "GSoC",
  "open source",
  "hackathon",
  "mobile",
  "robotics",
  "design",
];

export default function TechPostComposer({
  onClose,
  onPosted,
  initialType = "discussion",
}: {
  onClose: () => void;
  onPosted: (postId: string, isCollab: boolean) => void;
  initialType?: PostType;
}) {
  const supabase = createClient();
  const [type, setType] = useState<PostType>(initialType);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const toggleTag = (tag: string) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : prev.length < 5 ? [...prev, tag] : prev));
  };

  const addCustomTag = () => {
    const tag = tagInput.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    if (!tag || tags.includes(tag)) {
      setTagInput("");
      return;
    }
    if (tags.length >= 5) return;
    setTags((prev) => [...prev, tag]);
    setTagInput("");
  };

  const handleSubmit = async () => {
    if (!title.trim()) return;
    setPosting(true);
    setError(null);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setPosting(false);
      return;
    }
    const { data, error: insertError } = await supabase
      .from("tech_posts")
      .insert({
        type,
        title: title.trim(),
        body: body.trim(),
        tags,
        author_id: user.id,
      })
      .select("id")
      .single();
    setPosting(false);
    if (insertError || !data) {
      setError("Could not post. Try again.");
      return;
    }
    onPosted(data.id, type === "collab");
  };

  const meta = TYPE_META[type];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Start a post">
      <div className="bg-white rounded-3xl shadow-lg w-full max-w-2xl max-h-[92vh] overflow-y-auto animate-scale-up">
        <div className="p-5 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 tracking-tight">Start a post</h2>
            <button onClick={onClose} aria-label="Close" className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(Object.keys(TYPE_META) as PostType[]).map((t) => {
              const m = TYPE_META[t];
              const Icon = m.icon;
              const active = type === t;
              return (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  aria-pressed={active}
                  className={`text-left p-3.5 rounded-2xl border-2 transition-all duration-200 ${
                    active ? "border-accent bg-accent-soft/50" : "border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${active ? "text-accent" : "text-slate-400"}`} />
                  <p className={`mt-2 text-sm font-bold ${active ? "text-accent" : "text-slate-700"}`}>{m.label}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-400 leading-snug">{m.hint}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="field-label">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="A short, specific title"
                className="input"
              />
            </div>

            <div>
              <label className="field-label">Details (markdown supported)</label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write the body here. Markdown works: **bold**, link to your repo, code blocks with ``` fences"
                className="input min-h-[160px] resize-y font-mono text-sm"
              />
              <p className="mt-1.5 text-[11px] font-semibold text-slate-400">
                **bold**, `inline code`, ``` code blocks ``` and links all render.
              </p>
            </div>

            <div>
              <label className="field-label">Tags (up to 5)</label>
              <div className="flex flex-wrap gap-2">
                {PRESET_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    aria-pressed={tags.includes(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 border ${
                      tags.includes(tag)
                        ? "bg-accent text-white border-accent"
                        : "bg-white text-slate-500 border-slate-200 hover:border-accent/40"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addCustomTag()}
                  placeholder="Add your own tag..."
                  className="input flex-1 py-2 text-sm"
                />
                <button type="button" onClick={addCustomTag} aria-label="Add tag" className="btn btn-ghost px-3.5">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-accent-soft text-accent hover:bg-accent hover:text-white transition-colors"
                    >
                      #{tag} ×
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <p className="mt-4 text-[11px] font-semibold text-slate-400">
            Text only by design: no photos here. Collab requests nudge people who engage with your tags.
          </p>

          {error && <p className="mt-3 text-sm font-semibold text-rose-500">{error}</p>}

          <div className="mt-5 flex justify-end gap-2">
            <button onClick={onClose} className="btn btn-ghost px-5 py-2.5">Cancel</button>
            <button onClick={handleSubmit} disabled={posting || !title.trim()} className="btn btn-ink px-6 py-2.5">
              {posting ? "Posting..." : `Post ${meta.label}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}