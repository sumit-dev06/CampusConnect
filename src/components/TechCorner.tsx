"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUp,
  GitBranch,
  MessageSquare,
  Reply,
  Trash2,
  Link2,
  Code2,
  Terminal,
  Globe,
  ChevronLeft,
  Send,
  Plus,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { TechCornerIllo } from "@/components/Illustrations";
import MarkdownBody from "@/components/MarkdownBody";
import TechPostComposer from "@/components/TechPostComposer";
import { branchYearLabel } from "@/lib/roll-info";
import { deletePostAsAdmin, deleteCommentAsAdmin } from "@/app/actions/admin";

export type PostType = "discussion" | "build" | "collab";

type AuthorRef = {
  username: string | null;
  full_name: string | null;
  roll_no: string | null;
  socials: Record<string, string> | null;
};

type TechComment = {
  id: string;
  post_id: string;
  author_id: string;
  parent_id: string | null;
  body: string;
  created_at: string;
  author: AuthorRef | null;
};

type TechPost = {
  id: string;
  type: PostType;
  title: string;
  body: string;
  tags: string[];
  author_id: string | null;
  pinned: boolean;
  created_at: string;
  author: AuthorRef | null;
  votes: { user_id: string }[];
  comments: TechComment[];
};

export const POST_TYPE_META: Record<PostType, { label: string; chip: string }> = {
  discussion: { label: "Discussion", chip: "bg-accent-soft text-accent" },
  build: { label: "Build log", chip: "bg-emerald-50 text-emerald-600" },
  collab: { label: "Collab request", chip: "bg-amber-50 text-amber-600" },
};

export function authorName(author: AuthorRef | null, fallback = "Student") {
  if (!author) return fallback;
  return author.username || author.full_name || fallback;
}

export function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

function excerpt(body: string, max = 240) {
  const stripped = body
    .replace(/```[\s\S]*?```/g, "[ code ]")
    .replace(/[#*_>`~|[\]()]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return stripped.length > max ? stripped.slice(0, max).trimEnd() + "..." : stripped;
}

function socialLinks(socials: Record<string, string> | null | undefined) {
  const defs: { key: string; icon: typeof Link2; label: string; prefix: string }[] = [
    { key: "github", icon: GitBranch, label: "GitHub", prefix: "https://github.com/" },
    { key: "linkedin", icon: Link2, label: "LinkedIn", prefix: "https://www.linkedin.com/in/" },
    { key: "leetcode", icon: Code2, label: "LeetCode", prefix: "https://leetcode.com/" },
    { key: "codeforces", icon: Terminal, label: "Codeforces", prefix: "https://codeforces.com/profile/" },
    { key: "website", icon: Globe, label: "Website", prefix: "" },
  ];
  if (!socials) return [];
  return defs
    .filter((d) => socials[d.key])
    .map((d) => ({
      ...d,
      href: /^https?:\/\//.test(socials[d.key]) ? socials[d.key] : d.prefix + socials[d.key],
    }));
}

function initialsFrom(name: string | null | undefined) {
  return (
    name
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ?? "U"
  );
}

function Avatar({ author, size = "md" }: { author: AuthorRef | null; size?: "sm" | "md" }) {
  const name = authorName(author);
  const cls = size === "sm" ? "w-8 h-8 text-[11px]" : "w-11 h-11 text-sm";
  return (
    <div className={`${cls} rounded-full bg-accent-soft text-accent flex items-center justify-center font-bold shrink-0`}>
      {initialsFrom(name)}
    </div>
  );
}

export default function TechCorner({ initialPostId = null, isAdmin = false, profile }: { initialPostId?: string | null; isAdmin?: boolean; profile?: any }) {
  const supabase = createClient();
  const [posts, setPosts] = useState<TechPost[]>([]);
  const [myId, setMyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | PostType>("all");
  const [sort, setSort] = useState<"recent" | "top">("recent");
  const [openPostId, setOpenPostId] = useState<string | null>(initialPostId);
  const [composerOpen, setComposerOpen] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const loadPosts = useCallback(async (preferredOpen?: string | null) => {
    const { data } = await supabase
      .from("tech_posts")
      .select("*, author:author_id(username, full_name, roll_no, socials)")
      .order("pinned", { ascending: false })
      .order("created_at", { ascending: false });
    if (!data) return;
    const ids = data.map((p) => p.id);
    const [{ data: votes }, { data: comments }] = await Promise.all([
      supabase.from("post_votes").select("post_id, user_id").in("post_id", ids),
      supabase
        .from("tech_comments")
        .select("*, author:author_id(username, full_name, roll_no)")
        .in("post_id", ids)
        .order("created_at", { ascending: true }),
    ]);
    const votesByPost = new Map<string, { user_id: string }[]>();
    (votes ?? []).forEach((v) => {
      const list = votesByPost.get(v.post_id) ?? [];
      list.push({ user_id: v.user_id });
      votesByPost.set(v.post_id, list);
    });
    const commentsByPost = new Map<string, TechComment[]>();
    (comments ?? []).forEach((c) => {
      const list = commentsByPost.get(c.post_id) ?? [];
      list.push(c as TechComment);
      commentsByPost.set(c.post_id, list);
    });
    setPosts(
      (data as TechPost[]).map((p) => ({
        ...p,
        votes: votesByPost.get(p.id) ?? [],
        comments: commentsByPost.get(p.id) ?? [],
      }))
    );
    setLoading(false);
    if (preferredOpen !== undefined) setOpenPostId(preferredOpen);
  }, [supabase]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!ignore) setMyId(user?.id ?? null);
      if (!ignore) loadPosts(initialPostId);
    })();
    return () => {
      ignore = true;
    };
  }, [supabase, loadPosts, initialPostId]);

  const openPost = posts.find((p) => p.id === openPostId) ?? null;

  const toggleVote = async (post: TechPost) => {
    if (!myId) return;
    const voted = post.votes.some((v) => v.user_id === myId);
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? {
              ...p,
              votes: voted
                ? p.votes.filter((v) => v.user_id !== myId)
                : [...p.votes, { user_id: myId }],
            }
          : p
      )
    );
    if (voted) {
      await supabase.from("post_votes").delete().eq("post_id", post.id).eq("user_id", myId);
    } else {
      await supabase.from("post_votes").insert({ post_id: post.id, user_id: myId });
    }
  };

  const handleComment = async (postId: string, parentId: string | null, text: string) => {
    if (!profile?.username) {
      alert("Please set a username in your Profile first to reply in the Tech Corner.");
      return;
    }
    if (!text.trim() || !myId) return;
    const { error } = await supabase
      .from("tech_comments")
      .insert({ post_id: postId, author_id: myId, parent_id: parentId, body: text.trim() });
    if (error) return;
    setCommentText("");
    setReplyText("");
    setReplyTo(null);
    await loadPosts();
  };

  const handleDeletePost = async (post: TechPost) => {
    if (!confirm("Delete this post and all its comments?")) return;
    if (isAdmin) {
      await deletePostAsAdmin(post.id);
    } else {
      await supabase.from("tech_posts").delete().eq("id", post.id);
    }
    setOpenPostId(null);
    await loadPosts();
  };

  const handleDeleteComment = async (comment: TechComment) => {
    if (!confirm("Delete this comment?")) return;
    if (isAdmin) {
      await deleteCommentAsAdmin(comment.id);
    } else {
      await supabase.from("tech_comments").delete().eq("id", comment.id);
    }
    await loadPosts();
  };

  const visiblePosts = useMemo(() => {
    const filtered = filter === "all" ? posts : posts.filter((p) => p.type === filter && !p.pinned);
    const sorted = [...filtered].sort((a, b) =>
      sort === "top" ? b.votes.length - a.votes.length || +new Date(b.created_at) - +new Date(a.created_at) : +new Date(b.created_at) - +new Date(a.created_at)
    );
    return sorted;
  }, [posts, filter, sort]);

  return (
    <div className="flex flex-col gap-6 pb-20 max-w-3xl mx-auto w-full">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">Tech Corner</h1>
          <p className="text-slate-500 font-medium mt-1">
            Discussions, build logs and collab requests. Post under your username, no photos needed.
          </p>
        </div>
        <button 
          onClick={() => {
            if (!profile?.username) {
              alert("Please set a username in your Profile first to post in the Tech Corner.");
              return;
            }
            setComposerOpen(true);
          }} 
          className="btn btn-ink px-5 py-3"
        >
          <Plus className="w-4 h-4" />
          Start a post
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["all", "All"],
            ["discussion", "Discussions"],
            ["build", "Build logs"],
            ["collab", "Collab requests"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            aria-pressed={filter === id}
            className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all duration-200 ${
              filter === id ? "bg-ink text-white shadow-sm" : "bg-white/80 border border-slate-200/80 text-slate-500 hover:text-slate-900"
            }`}
          >
            {label}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-1 bg-white/80 border border-slate-200/80 rounded-full p-1">
          {(
            [
              ["recent", "Recent"],
              ["top", "Top"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setSort(id)}
              aria-pressed={sort === id}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
                sort === id ? "bg-accent text-white" : "text-slate-400"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-white/50 animate-pulse rounded-2xl border border-slate-100" />
          ))}
        </div>
      ) : openPost ? (
        <PostDetail
          post={openPost}
          myId={myId}
          isAdmin={isAdmin}
          commentText={commentText}
          replyTo={replyTo}
          replyText={replyText}
          setCommentText={setCommentText}
          setReplyTo={setReplyTo}
          setReplyText={setReplyText}
          onBack={() => setOpenPostId(null)}
          onVote={toggleVote}
          onComment={handleComment}
          onDeletePost={handleDeletePost}
          onDeleteComment={handleDeleteComment}
        />
      ) : (
        <div className="space-y-4">

          {visiblePosts.length === 0 ? (
            <div className="text-center py-16 px-6 card rounded-3xl">
              <div className="w-44 mx-auto">
                <TechCornerIllo />
              </div>
              <p className="mt-5 font-bold text-slate-600">
                {filter === "all" ? "No posts yet." : "Nothing in this tab yet."}
              </p>
              <p className="text-sm text-slate-400 font-medium mt-1">
                {filter === "all" && "Start a discussion, or share what you are building today."}
                {filter === "discussion" && "Start a new discussion and talk to the community."}
                {filter === "build" && "Share your latest project or build log here."}
                {filter === "collab" && "Looking for teammates? Post a collab request."}
              </p>
            </div>
          ) : (
            visiblePosts.map((post) => {
              const voted = myId ? post.votes.some((v) => v.user_id === myId) : false;
              const meta = POST_TYPE_META[post.type];
              return (
                <article key={post.id} className="card card-hover p-5 flex gap-4">
                  <div className="flex flex-col items-center gap-1 pt-1 shrink-0">
                    <button
                      onClick={() => toggleVote(post)}
                      aria-label={voted ? "Remove upvote" : "Upvote"}
                      aria-pressed={voted}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 ${
                        voted ? "bg-accent text-white" : "text-slate-400 hover:bg-accent-soft hover:text-accent"
                      }`}
                    >
                      <ArrowUp className="w-4.5 h-4.5" />
                    </button>
                    <span className={`text-xs font-bold ${voted ? "text-accent" : "text-slate-500"}`}>
                      {post.votes.length}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${meta.chip}`}>
                        {meta.label}
                      </span>
                      {post.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="text-[11px] font-bold text-slate-400">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <button onClick={() => setOpenPostId(post.id)} className="block mt-2 w-full text-left">
                      <h3 className="font-display font-bold text-xl text-slate-900 tracking-tight hover:text-accent transition-colors">
                        {post.title}
                      </h3>
                    </button>
                    <p className="mt-1.5 text-sm text-slate-500 font-medium leading-relaxed">{excerpt(post.body)}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-slate-400">
                      <span className="font-bold text-slate-600">
                        {post.pinned || !post.author ? "CampusConnect" : authorName(post.author)}
                      </span>
                      {post.author?.roll_no && <span>{branchYearLabel(post.author.roll_no)}</span>}
                      <span>{timeAgo(post.created_at)}</span>
                      <button
                        onClick={() => setOpenPostId(post.id)}
                        className="flex items-center gap-1.5 text-slate-400 hover:text-accent transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        {post.comments.length}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {composerOpen && (
        <TechPostComposer
          initialType={filter === "all" ? "discussion" : filter}
          onClose={() => setComposerOpen(false)}
          onPosted={async (postId, isCollab) => {
            setComposerOpen(false);
            await loadPosts();
            if (isCollab) await supabase.rpc("notify_collab_matches", { p_post_id: postId });
            setOpenPostId(postId);
          }}
        />
      )}
    </div>
  );
}

function PostDetail({
  post,
  myId,
  isAdmin,
  commentText,
  replyTo,
  replyText,
  setCommentText,
  setReplyTo,
  setReplyText,
  onBack,
  onVote,
  onComment,
  onDeletePost,
  onDeleteComment,
}: {
  post: TechPost;
  myId: string | null;
  isAdmin: boolean;
  commentText: string;
  replyTo: string | null;
  replyText: string;
  setCommentText: (v: string) => void;
  setReplyTo: (v: string | null) => void;
  setReplyText: (v: string) => void;
  onBack: () => void;
  onVote: (post: TechPost) => void;
  onComment: (postId: string, parentId: string | null, text: string) => void;
  onDeletePost: (post: TechPost) => void;
  onDeleteComment: (comment: TechComment) => void;
}) {
  const voted = myId ? post.votes.some((v) => v.user_id === myId) : false;
  const meta = POST_TYPE_META[post.type];
  const links = socialLinks(post.author?.socials);
  const topLevel = post.comments.filter((c) => !c.parent_id);
  const replies = (parentId: string) => post.comments.filter((c) => c.parent_id === parentId);
  const isSystem = !post.author || post.pinned;

  return (
    <div className="card rounded-3xl p-6 sm:p-8 animate-fade-in-up">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-bold text-slate-400 hover:text-accent transition-colors">
        <ChevronLeft className="w-4 h-4" />
        Back to Tech Corner
      </button>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${meta.chip}`}>{meta.label}</span>
        {post.pinned && (
          <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-ink text-white">
            Weekly prompt
          </span>
        )}
        {post.tags.map((tag) => (
          <span key={tag} className="text-xs font-bold text-slate-400">#{tag}</span>
        ))}
        {(post.author_id === myId || isAdmin) && !post.pinned && (
          <button
            onClick={() => onDeletePost(post)}
            aria-label="Delete post"
            className="ml-auto text-slate-300 hover:text-rose-500 transition p-1.5"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <h1 className="mt-4 font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight leading-tight">
        {post.title}
      </h1>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Avatar author={post.author} />
        <div className="min-w-0">
          <p className="font-bold text-slate-900 text-sm">
            {isSystem ? "CampusConnect" : authorName(post.author)}
          </p>
          <p className="text-xs text-slate-400 font-semibold">
            {post.author?.roll_no ? (
              <>
                {branchYearLabel(post.author.roll_no)} · {timeAgo(post.created_at)}
              </>
            ) : (
              timeAgo(post.created_at)
            )}
            {!isSystem && !post.author?.username && post.author?.full_name && (
              <span className="text-slate-300"> · real name shown as no username set</span>
            )}
          </p>
        </div>
        {links.length > 0 && (
          <div className="flex items-center gap-1.5 ml-auto">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <a
                  key={link.key}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${link.label} of ${authorName(post.author)}`}
                  className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-400 hover:text-accent hover:border-accent/40 flex items-center justify-center transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-6 border-t border-slate-100 pt-6">
        {post.body.trim() ? (
          <MarkdownBody markdown={post.body} />
        ) : (
          <p className="text-slate-400 text-sm font-medium">No details yet. Reply below to ask.</p>
        )}
      </div>

      <div className="mt-6 pt-5 border-t border-slate-100 flex items-center gap-3">
        <button
          onClick={() => onVote(post)}
          aria-pressed={voted}
          aria-label={voted ? "Remove upvote" : "Upvote"}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
            voted ? "bg-accent text-white shadow-sm" : "bg-slate-50 text-slate-500 hover:bg-accent-soft hover:text-accent"
          }`}
        >
          <ArrowUp className="w-4 h-4" />
          {post.votes.length} {post.votes.length === 1 ? "upvote" : "upvotes"}
        </button>
        <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4" />
          {post.comments.length} {post.comments.length === 1 ? "reply" : "replies"}
        </span>
      </div>

      <div className="mt-8">
        <h2 className="font-display font-bold text-lg text-slate-900 tracking-tight">Replies</h2>

        {post.comments.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400 font-medium">No replies yet. Be the first to respond.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {topLevel.map((comment) => (
              <CommentBlock
                key={comment.id}
                comment={comment}
                replies={replies(comment.id)}
                myId={myId}
                isAdmin={isAdmin}
                replyTo={replyTo}
                replyText={replyText}
                setReplyTo={setReplyTo}
                setReplyText={setReplyText}
                onComment={onComment}
                onDelete={onDeleteComment}
              />
            ))}
          </div>
        )}

        <div className="mt-5">
          <textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a reply. Markdown works here too."
            className="w-full bg-slate-50/80 border border-slate-100 p-4 rounded-xl outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition min-h-[80px] resize-none text-slate-700 text-sm font-medium"
          />
          <div className="flex justify-end mt-2">
            <button
              onClick={() => onComment(post.id, null, commentText)}
              disabled={!commentText.trim()}
              className="btn btn-ink px-5 py-2.5"
            >
              <Send className="w-4 h-4" />
              Reply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CommentBlock({
  comment,
  replies,
  myId,
  isAdmin,
  replyTo,
  replyText,
  setReplyTo,
  setReplyText,
  onComment,
  onDelete,
}: {
  comment: TechComment;
  replies: TechComment[];
  myId: string | null;
  isAdmin: boolean;
  replyTo: string | null;
  replyText: string;
  setReplyTo: (v: string | null) => void;
  setReplyText: (v: string) => void;
  onComment: (postId: string, parentId: string | null, text: string) => void;
  onDelete: (comment: TechComment) => void;
}) {
  return (
    <div className="bg-slate-50/90 border border-slate-100 rounded-2xl p-4">
      <div className="flex items-start gap-3">
        <Avatar author={comment.author} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-xs font-bold text-slate-700">{authorName(comment.author)}</p>
            {comment.author?.roll_no && (
              <span className="text-[10px] font-bold text-slate-400">{branchYearLabel(comment.author.roll_no)}</span>
            )}
            <span className="text-[10px] font-semibold text-slate-400">{timeAgo(comment.created_at)}</span>
          </div>
          <p className="mt-1 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{comment.body}</p>
          <div className="mt-2 flex items-center gap-3">
            <button
              onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
              className="flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-accent transition-colors"
            >
              <Reply className="w-3 h-3" />
              Reply
            </button>
            {(comment.author_id === myId || isAdmin) && (
              <button
                onClick={() => onDelete(comment)}
                aria-label="Delete comment"
                className="text-[11px] font-bold text-slate-300 hover:text-rose-500 transition"
              >
                Delete
              </button>
            )}
          </div>

          {replyTo === comment.id && (
            <div className="mt-2 flex gap-2">
              <input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onComment(comment.post_id, comment.id, replyText)}
                placeholder={`Reply to ${authorName(comment.author)}...`}
                className="flex-1 bg-white border border-slate-200 px-4 py-2 rounded-xl outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition text-sm font-medium text-slate-700"
              />
              <button
                onClick={() => onComment(comment.post_id, comment.id, replyText)}
                aria-label="Send reply"
                className="btn btn-accent px-3.5"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {replies.length > 0 && (
            <div className="mt-3 ml-2 pl-4 border-l-2 border-slate-200 space-y-3">
              {replies.map((reply) => (
                <div key={reply.id} className="flex items-start gap-3">
                  <Avatar author={reply.author} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-xs font-bold text-slate-700">{authorName(reply.author)}</p>
                      {reply.author?.roll_no && (
                        <span className="text-[10px] font-bold text-slate-400">{branchYearLabel(reply.author.roll_no)}</span>
                      )}
                      <span className="text-[10px] font-semibold text-slate-400">{timeAgo(reply.created_at)}</span>
                      {(reply.author_id === myId || isAdmin) && (
                        <button
                          onClick={() => onDelete(reply)}
                          aria-label="Delete reply"
                          className="text-[11px] font-bold text-slate-300 hover:text-rose-500 transition"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{reply.body}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}