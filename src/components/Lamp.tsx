"use client";

import { useEffect, useState } from "react";

import { Moon, Sun } from "lucide-react";

export default function Lamp() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (document.documentElement.classList.contains("dark")) {
      setOn(true);
    }
  }, []);

  const handleToggle = () => {
    const next = !on;
    setOn(next);
    if (next) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={on}
      aria-label={on ? "Switch to light mode" : "Switch to dark mode"}
      className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-100 transition-colors shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {on ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}
