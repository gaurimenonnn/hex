"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { LANDING_PREVIEW_TRACKS, TECH_ROLE_CATALOG } from "@/lib/gt-catalog";
import { getIndustryTheme } from "@/lib/industry-colors";

const STACKED_TRANSFORMS = [
  "translate(105%, 52%) rotate(-8deg) scale(0.92)",
  "translate(0%, 50%) rotate(-3deg) scale(0.94)",
  "translate(-105%, 52%) rotate(4deg) scale(0.92)",
  "translate(105%, -52%) rotate(-5deg) scale(0.93)",
  "translate(0%, -54%) rotate(2deg) scale(0.95)",
  "translate(-105%, -52%) rotate(7deg) scale(0.92)",
];

const QUICK_MAJORS = [
  { label: "Computer Science", color: "#3D5AFE", fg: "#ffffff" },
  { label: "Industrial Engineering", color: "#8338EC", fg: "#ffffff" },
  { label: "Business Administration", color: "#FBAC07", fg: "#111111" },
  { label: "Mechanical Engineering", color: "#FB5607", fg: "#ffffff" },
  { label: "Aerospace Engineering", color: "#118AB2", fg: "#ffffff" },
  { label: "Biomedical Engineering", color: "#EF476F", fg: "#ffffff" },
];

export function LandingInteractive() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [spread, setSpread] = useState(false);
  const [animatingDeck, setAnimatingDeck] = useState(false);
  const [highlightedMajor, setHighlightedMajor] = useState<string | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setTimeout(() => triggerSpread(true), 180);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function triggerSpread(next: boolean) {
    setAnimatingDeck(true);
    setSpread(next);
    setTimeout(() => setAnimatingDeck(false), 750);
  }

  return (
    <section
      ref={sectionRef}
      className="mx-auto max-w-6xl px-6 py-20 lg:py-24 overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#777777] mb-2">
            Role Deck
          </p>
          <h2 className="text-3xl sm:text-[40px] font-semibold tracking-[-0.025em] text-[#111111] leading-[1.12]">
            Every major has a path across industries
          </h2>
        </div>

        <Link
          href="/auth"
          className="inline-flex items-center gap-1.5 text-base font-medium text-[#111111] hover:text-[#3D5AFE] transition-colors"
        >
          See all {TECH_ROLE_CATALOG.length} tracks
          <ArrowUpRight className="h-5 w-5 text-[#FBAC07]" />
        </Link>
      </div>

      {/* Interactive Colorful Major Highlighter (highlights matching cards without hiding any) */}
      <div className="flex flex-wrap items-center gap-2.5 mb-9">
        <span className="text-sm text-[#777777] mr-1">
          Highlight matches for:
        </span>
        {QUICK_MAJORS.map((m) => {
          const active = highlightedMajor === m.label;
          return (
            <button
              key={m.label}
              type="button"
              onClick={() =>
                setHighlightedMajor(active ? null : m.label)
              }
              style={
                active
                  ? { backgroundColor: m.color, color: m.fg, borderColor: m.color }
                  : undefined
              }
              className={`hex-pill rounded-full border px-4 py-1.5 text-sm font-medium cursor-pointer ${
                active
                  ? ""
                  : "bg-white border-[#E8E8E8] text-[#444444] hover:border-[#111111] hover:text-[#111111]"
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Colorful Role Deck Cards */}
      <div
        className="grid grid-cols-1 md:grid-cols-3 gap-6 relative"
        onClick={() => {
          if (!spread) triggerSpread(true);
        }}
      >
        {LANDING_PREVIEW_TRACKS.map((role, index) => {
          const theme = getIndustryTheme(role.industry);
          const matchesHighlighted =
            !highlightedMajor ||
            role.bestFitMajors.some((m) =>
              m.toLowerCase().includes(highlightedMajor.toLowerCase())
            );

          return (
            <div
              key={role.id}
              style={{
                transform: spread
                  ? "translate(0%, 0%) rotate(0deg) scale(1)"
                  : STACKED_TRANSFORMS[index] || "none",
                transition: animatingDeck
                  ? `transform 620ms cubic-bezier(0.22,1,0.36,1) ${index * 45}ms, box-shadow 500ms ease, border-color 120ms ease, opacity 200ms ease`
                  : "border-color 120ms ease, transform 180ms ease, opacity 200ms ease",
                zIndex: spread ? 1 : LANDING_PREVIEW_TRACKS.length - index,
                opacity: matchesHighlighted ? 1 : 0.38,
                borderColor:
                  highlightedMajor && matchesHighlighted
                    ? theme.accent
                    : undefined,
              }}
              className={`rounded-[20px] border border-[#E8E8E8] hover:border-[#BDBDBD] bg-white overflow-hidden flex flex-col justify-between max-md:!transform-none ${
                spread
                  ? "shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
                  : "shadow-[0_14px_34px_-12px_rgba(0,0,0,0.16)] cursor-pointer"
              }`}
            >
              {/* Colorful Top Accent Band */}
              <div
                className="px-6 py-4 flex items-center justify-between"
                style={{ backgroundColor: theme.softBg }}
              >
                <span
                  className="inline-flex items-center rounded-full px-3.5 py-1 text-xs sm:text-sm font-medium"
                  style={{ backgroundColor: theme.accent, color: theme.pillText }}
                >
                  {role.industry}
                </span>
                <span className="text-sm font-medium text-[#777777]">
                  0{index + 1}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#111111] mb-4">
                    {role.title}
                  </h3>

                  <ul className="space-y-2.5 mb-6">
                    {role.bullets.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-base text-[#444444] leading-relaxed"
                      >
                        <Check
                          className="h-5 w-5 shrink-0 mt-0.5"
                          style={{ color: theme.accent }}
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[#E8E8E8]">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#888888] mb-1.5">
                    Common majors
                  </p>
                  <p className="text-sm sm:text-base font-medium text-[#111111] leading-relaxed">
                    {role.bestFitMajors
                      .slice(0, 3)
                      .map((m) => m.split(" (")[0])
                      .join(" · ")}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
