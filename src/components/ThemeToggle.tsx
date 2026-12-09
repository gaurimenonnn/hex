"use client";

import React, { useEffect, useState } from "react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("hex-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("hex-theme", "light");
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
    >
      <span className="hidden lg:inline">{dark ? "Dark" : "Light"}</span>
      <span
        className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${
          dark ? "bg-[#8338EC]" : "bg-[#D8D8D8]"
        }`}
      >
        <span
          className={`absolute top-[2px] left-[2px] h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-300 ${
            dark ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}
