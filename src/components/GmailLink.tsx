"use client";

import { useEffect, useState } from "react";
import { Mail } from "lucide-react";

const collegeEmail = (rollNo: string) => `${rollNo.trim().toLowerCase()}@nith.ac.in`;

const gmailWebUrl = (email: string) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;

export default function GmailLink({
  rollNo,
  light = false,
  className = "",
}: {
  rollNo: string;
  light?: boolean;
  className?: string;
}) {
  const email = collegeEmail(rollNo);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      e.preventDefault();
      window.location.href = `mailto:${email}`;
    }
  };

  const href = isMobile ? `mailto:${email}` : gmailWebUrl(email);

  return (
    <a
      href={href}
      onClick={handleClick}
      target={isMobile ? undefined : "_blank"}
      rel={isMobile ? undefined : "noopener noreferrer"}
      aria-label={`Email ${email}`}
      title={email}
      className={`inline-flex items-center justify-center w-9 h-9 rounded-xl shrink-0 transition-colors ${
        light
          ? "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white"
          : "bg-slate-50 text-slate-500 border border-slate-200/70 hover:bg-accent-soft hover:text-accent"
      } ${className}`}
    >
      <Mail className="w-4 h-4" />
    </a>
  );
}