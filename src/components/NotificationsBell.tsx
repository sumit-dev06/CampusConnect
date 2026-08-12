"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Notification = {
  id: string;
  type: string;
  title: string;
  post_id: string | null;
  read: boolean;
  created_at: string;
};

function timeLabel(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${Math.max(mins, 1)}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export default function NotificationsBell() {
  const supabase = createClient();
  const router = useRouter();
  const [items, setItems] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [myId, setMyId] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let ignore = false;
    supabase.auth.getUser().then(({ data }) => {
      if (!ignore) setMyId(data.user?.id ?? null);
    });
    return () => {
      ignore = true;
    };
  }, [supabase]);

  useEffect(() => {
    if (!myId) return;
    const load = async () => {
      const { data } = await supabase
        .from("notifications")
        .select("id, type, title, post_id, read, created_at")
        .eq("user_id", myId)
        .order("created_at", { ascending: false })
        .limit(20);
      if (data) setItems(data);
    };
    load();
    pollRef.current = setInterval(load, 30000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [myId, supabase]);

  const unread = items.filter((n) => !n.read).length;

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next && myId && unread > 0) {
      const { error } = await supabase
        .from("notifications")
        .update({ read: true })
        .eq("user_id", myId)
        .eq("read", false);
      if (!error) {
        setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      }
    }
  };

  const handleClick = (n: Notification) => {
    setOpen(false);
    const query = n.post_id ? `?tab=tech&post=${n.post_id}` : "?tab=tech";
    router.push(`/dashboard${query}`);
  };

  return (
    <div className="relative">
      <button
        onClick={toggle}
        aria-label={open ? "Close notifications" : "Open notifications"}
        className="relative p-2.5 text-slate-500 hover:bg-slate-100 rounded-lg transition"
      >
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-3 w-80 max-h-[420px] overflow-y-auto bg-white/95 backdrop-blur-xl rounded-2xl shadow-lg border border-slate-200/80 z-50 animate-fade-in-up">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <p className="font-display font-bold text-sm text-slate-900 tracking-tight">Notifications</p>
              {unread > 0 && <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500">{unread} new</span>}
            </div>
            {items.length === 0 ? (
              <p className="p-6 text-center text-sm font-medium text-slate-400">
                Nothing here yet. Collab requests that match your tags will show up.
              </p>
            ) : (
              <div className="p-2">
                {items.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => handleClick(n)}
                    className={`w-full text-left flex items-start gap-3 rounded-xl p-3 transition-colors ${
                      n.read ? "hover:bg-slate-50" : "bg-accent-soft/40 hover:bg-accent-soft/70"
                    }`}
                  >
                    <span className={`w-8 h-8 rounded-lg ${n.read ? "bg-slate-100 text-slate-400" : "bg-accent text-white"} flex items-center justify-center shrink-0`}>
                      <Users className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-slate-800 leading-snug">{n.title}</span>
                      <span className="block mt-0.5 text-[11px] font-semibold text-slate-400">{timeLabel(n.created_at)}</span>
                    </span>
                    {!n.read && <span className="ml-auto mt-1 w-2 h-2 rounded-full bg-accent shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}