"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SessionNav({
  compact = false,
  bottom = false,
}: {
  compact?: boolean;
  bottom?: boolean;
}) {
  const [user, setUser] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      if (!cancelled) setUser(!!data.session);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const ink = compact
    ? "btn btn-ink px-3 py-1.5 text-xs sm:px-5 sm:py-2.5 sm:text-sm"
    : "btn btn-ink px-5 py-2.5 text-sm";
  const ghost = compact
    ? "btn btn-ghost px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm"
    : "btn btn-ghost px-4 py-2 text-sm";

  if (bottom) {
    if (user === null) {
      return (
        <span
          aria-hidden="true"
          className="btn btn-accent mt-9 px-8 py-3.5 text-base opacity-40 pointer-events-none"
        >
          ...
        </span>
      );
    }
    return user ? (
      <Link href="/dashboard" className="btn btn-accent mt-9 px-8 py-3.5 text-base">
        Open the dashboard
      </Link>
    ) : (
      <Link href="/login" className="btn btn-accent mt-9 px-8 py-3.5 text-base">
        Sign in with Google
      </Link>
    );
  }

  if (user === null) {
    return (
      <span
        aria-hidden="true"
        className={`${ink} opacity-40 pointer-events-none`}
      >
        ...
      </span>
    );
  }

  return user ? (
    <Link href="/dashboard" className={ghost}>
      Dashboard
    </Link>
  ) : (
    <Link href="/login" className={ink}>
      Sign in
    </Link>
  );
}