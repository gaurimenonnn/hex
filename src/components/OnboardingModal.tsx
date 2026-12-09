"use client";

import React, { useState } from "react";
import { Compass, Award, Sparkles, Check } from "lucide-react";
import { INDUSTRIES, MAJORS } from "@/lib/gt-catalog";
import { getIndustryTheme } from "@/lib/industry-colors";
import { YellowJacketLoader } from "./YellowJacketLoader";
import type { AppUser } from "@/types/app";

const GOALS = [
  {
    id: "exploring",
    label: "Exploring Roles",
    desc: "Discover paths and match with peers",
    icon: Compass,
  },
  {
    id: "mentor",
    label: "Become a Verified Mentor",
    desc: "Share experience with fellow students",
    icon: Award,
  },
  {
    id: "both",
    label: "Both",
    desc: "Explore new paths while mentoring",
    icon: Sparkles,
  },
] as const;

export function OnboardingModal({
  user,
  onCompleted,
}: {
  user: AppUser;
  onCompleted: (updatedUser: AppUser) => void;
}) {
  const [name, setName] = useState(user.name || "");
  const [major, setMajor] = useState(user.major || MAJORS[0]);
  const [gradYear, setGradYear] = useState<number>(user.gradYear || 2027);
  const [goal, setGoal] = useState(user.goal || "exploring");
  const [industries, setIndustries] = useState<string[]>(
    user.industries.length > 0 ? user.industries : ["Tech & Software"]
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function toggleIndustry(ind: string) {
    setIndustries((prev) =>
      prev.includes(ind) ? prev.filter((i) => i !== ind) : [...prev, ind]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (industries.length === 0) {
      setError("Please select at least one industry to narrow down your feed.");
      return;
    }
    setSaving(true);

    try {
      const res = await fetch("/api/auth/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, major, gradYear, goal, industries }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save profile.");
        setSaving(false);
        return;
      }
      onCompleted(data.user);
    } catch {
      setError("Network error. Please try again.");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="animate-scale-in w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-6 sm:p-7 shadow-xl">
        {saving ? (
          <YellowJacketLoader compact label="Setting up your workspace..." />
        ) : (
          <>
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-1">
              Personalize your workspace
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] mb-5">
              Pick your major and target industries. You can change these anytime in Profile &amp; Settings.
            </p>

            {error && (
              <div className="rounded-xl bg-[#FCE8E6] border border-[#F6AEA9] px-3.5 py-2.5 text-sm text-[#A50E0E] mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-base text-[var(--text-primary)] focus:border-[#FBAC07] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                    Graduation Year
                  </label>
                  <select
                    value={gradYear}
                    onChange={(e) => setGradYear(Number(e.target.value))}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-base text-[var(--text-primary)] focus:border-[#FBAC07] focus:outline-none"
                  >
                    {[2025, 2026, 2027, 2028, 2029, 2030].map((yr) => (
                      <option key={yr} value={yr}>
                        Class of {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                  Major
                </label>
                <select
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-base text-[var(--text-primary)] focus:border-[#FBAC07] focus:outline-none"
                >
                  {MAJORS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              {/* Required Industry Selection */}
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                  Target Industries (select at least 1)
                </label>
                <div className="flex flex-wrap gap-2">
                  {INDUSTRIES.map((ind) => {
                    const active = industries.includes(ind);
                    const theme = getIndustryTheme(ind);
                    return (
                      <button
                        key={ind}
                        type="button"
                        onClick={() => toggleIndustry(ind)}
                        style={
                          active
                            ? {
                                backgroundColor: theme.accent,
                                color: theme.pillText,
                                borderColor: theme.accent,
                              }
                            : undefined
                        }
                        className={`hex-pill inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium cursor-pointer ${
                          active
                            ? ""
                            : "bg-[var(--bg-page)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />}
                        {ind}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                  Primary Goal
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {GOALS.map((g) => {
                    const Icon = g.icon;
                    const active = goal === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGoal(g.id)}
                        className={`flex flex-col items-start gap-2 rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                          active
                            ? "border-[#FBAC07] bg-[var(--hex-cream)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[#FBAC07]"
                        }`}
                      >
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                            active
                              ? "bg-[#FBAC07] text-[#141517]"
                              : "border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-[var(--text-primary)]">
                            {g.label}
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)] leading-snug">
                            {g.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="hex-pill w-full rounded-full bg-[#FBAC07] hover:bg-[#E59B00] text-[#141517] text-base font-semibold py-3 flex items-center justify-center gap-2 cursor-pointer"
              >
                Start Exploring
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
