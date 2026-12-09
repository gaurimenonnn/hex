"use client";

import React, { useState } from "react";

const SEGMENTS = [
  {
    id: "swe",
    pct: 42,
    label: "42% Software, AI & Infra",
    color: "#3D5AFE",
    roles: ["Software Engineer", "ML / AI Engineer", "Cloud & SRE", "Data Engineer"],
    majors: "CS, CompE, EE, Math, Physics",
    note: "Strongest volume of technical internship loops across hyperscalers and Atlanta startups.",
  },
  {
    id: "hybrid",
    pct: 33,
    label: "33% Product, Consulting & Finance",
    color: "#FBAC07",
    roles: ["Associate PM", "Management Consultant", "Product Analyst", "IB & Quant"],
    majors: "ISyE, Business, CS, Econ, Policy",
    note: "Fastest-growing crossover roles for students blending technical depth with strategy and storytelling.",
  },
  {
    id: "hardware",
    pct: 25,
    label: "25% Aero, Biotech, Energy & Design",
    color: "#2EC4B6",
    roles: ["Flight Systems Eng", "UX Designer", "Biomedical R&D", "Clean Energy Eng"],
    majors: "AE, ME, BME, Architecture, ID, CM",
    note: "High-impact domain roles across aerospace, healthcare devices, sustainability, and human-centered design.",
  },
] as const;

export function LandingOutcomes() {
  const [activeId, setActiveId] = useState<string>("hybrid");
  const activeSegment =
    SEGMENTS.find((s) => s.id === activeId) || SEGMENTS[1];

  return (
    <section id="outcomes" className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#777777]">
            Campus &amp; Atlanta Outcomes
          </p>
          <h2 className="text-3xl sm:text-[40px] font-semibold tracking-[-0.025em] text-[#111111] leading-[1.12]">
            Most students only apply to a fraction of roles hiring their major.
          </h2>
          <p className="text-base sm:text-lg text-[#555555] leading-relaxed">
            Click any segment below to see how majors map across industries.
          </p>
        </div>

        <div className="lg:col-span-7 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-b border-[#E8E8E8] pb-8">
            <div>
              <p className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#111111]">
                $84K
              </p>
              <p className="text-sm sm:text-base text-[#555555] mt-2 leading-snug">
                Median starting bachelor&apos;s salary across majors
              </p>
            </div>
            <div>
              <p className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#111111]">
                13K+
              </p>
              <p className="text-sm sm:text-base text-[#555555] mt-2 leading-snug">
                Metro Atlanta tech &amp; enterprise employers
              </p>
            </div>
            <div>
              <p className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#111111]">
                90%+
              </p>
              <p className="text-sm sm:text-base text-[#555555] mt-2 leading-snug">
                Career placement across colleges
              </p>
            </div>
          </div>

          {/* Interactive Stacked Bar + Live Spotlight */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm sm:text-base">
              <span className="font-medium text-[#111111]">
                Where graduates actually land
              </span>
              <span className="text-sm text-[#777777]">
                Career Outcomes &amp; CompTIA
              </span>
            </div>

            <div className="h-4 w-full rounded-full overflow-hidden flex gap-1 bg-white">
              {SEGMENTS.map((seg) => {
                const isActive = seg.id === activeId;
                return (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => setActiveId(seg.id)}
                    onMouseEnter={() => setActiveId(seg.id)}
                    style={{
                      width: `${seg.pct}%`,
                      backgroundColor: seg.color,
                      opacity: isActive ? 1 : 0.45,
                    }}
                    className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-200 cursor-pointer"
                    aria-label={seg.label}
                  />
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2.5">
              {SEGMENTS.map((seg) => {
                const isActive = seg.id === activeId;
                return (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => setActiveId(seg.id)}
                    style={
                      isActive
                        ? {
                            backgroundColor: seg.color,
                            color: seg.color === "#FBAC07" ? "#111111" : "#ffffff",
                            borderColor: seg.color,
                          }
                        : undefined
                    }
                    className={`hex-pill inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium cursor-pointer ${
                      isActive
                        ? ""
                        : "bg-white border-[#E8E8E8] text-[#555555] hover:border-[#111111] hover:text-[#111111]"
                    }`}
                  >
                    {!isActive && (
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                    )}
                    {seg.label}
                  </button>
                );
              })}
            </div>

            {/* Interactive Detail Card */}
            <div
              key={activeSegment.id}
              className="animate-fade-up rounded-[18px] border border-[#E8E8E8] bg-white p-5 sm:p-6 space-y-3"
              style={{ borderLeftWidth: "4px", borderLeftColor: activeSegment.color }}
            >
              <p className="text-base text-[#111111] leading-relaxed">
                {activeSegment.note}
              </p>
              <div className="flex flex-wrap gap-2">
                {activeSegment.roles.map((r) => (
                  <span
                    key={r}
                    className="rounded-full px-3.5 py-1 text-sm font-medium"
                    style={{
                      backgroundColor: `${activeSegment.color}18`,
                      color: "#111111",
                    }}
                  >
                    {r}
                  </span>
                ))}
              </div>
              <p className="text-sm text-[#666666]">
                Common majors:{" "}
                <span className="font-medium text-[#111111]">
                  {activeSegment.majors}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
