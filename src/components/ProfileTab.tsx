"use client";

import React, { useState } from "react";
import { Check, Save, Loader2, LogOut } from "lucide-react";
import { INDUSTRIES, MAJORS } from "@/lib/gt-catalog";
import { getIndustryTheme } from "@/lib/industry-colors";
import { ThemeToggle } from "./ThemeToggle";
import { VerifiedHexBadge } from "./HexLogo";
import type { AppUser } from "@/types/app";

export function ProfileTab({
  user,
  onUserUpdated,
  onLogout,
  onToast,
}: {
  user: AppUser;
  onUserUpdated: (updated: AppUser) => void;
  onLogout: () => Promise<void>;
  onToast: (type: "success" | "error", text: string) => void;
}) {
  const [name, setName] = useState(user.name);
  const [major, setMajor] = useState(user.major || MAJORS[0]);
  const [gradYear, setGradYear] = useState<number>(user.gradYear || 2027);
  const [goal, setGoal] = useState(user.goal || "exploring");
  const [industries, setIndustries] = useState<string[]>(
    user.industries.length > 0 ? user.industries : ["Tech & Software"]
  );
  const [saving, setSaving] = useState(false);

  function toggleIndustry(ind: string) {
    setIndustries((prev) =>
      prev.includes(ind) ? prev.filter((i) => i !== ind) : [...prev, ind]
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (industries.length === 0) {
      onToast("error", "Select at least one target industry.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, major, gradYear, goal, industries }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast("error", data.error || "Could not update profile.");
        setSaving(false);
        return;
      }

      onUserUpdated(data.user);
      onToast("success", "Profile & industry preferences saved");
    } catch {
      onToast("error", "Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
            Profile &amp; Settings
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] mt-1.5">
            Update your major, toggle target industries, and manage app preferences.
          </p>
        </div>

        {user.mentorProfile?.aiVerified && (
          <VerifiedHexBadge label={user.mentorProfile.verifiedRole} />
        )}
      </div>

      {/* Career & Industry Preferences Form */}
      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-7 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-base text-[var(--text-primary)] focus:border-[#FBAC07] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Email
            </label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-base text-[var(--text-secondary)] cursor-not-allowed"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Major
            </label>
            <select
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-base text-[var(--text-primary)] focus:border-[#FBAC07] focus:outline-none"
            >
              {MAJORS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Graduation Year
            </label>
            <select
              value={gradYear}
              onChange={(e) => setGradYear(Number(e.target.value))}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-base text-[var(--text-primary)] focus:border-[#FBAC07] focus:outline-none"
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
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
            Target Industries ({industries.length} selected)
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
                  className={`hex-pill inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm sm:text-base font-medium cursor-pointer ${
                    active
                      ? ""
                      : "bg-[var(--bg-page)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {active && <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />}
                  {ind}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
            Primary Goal
          </label>
          <select
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="w-full sm:max-w-xs rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-base text-[var(--text-primary)] focus:border-[#FBAC07] focus:outline-none"
          >
            <option value="exploring">Exploring Roles</option>
            <option value="mentor">Become a Verified Mentor</option>
            <option value="both">Both</option>
          </select>
        </div>

        <div className="pt-2 flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="hex-pill inline-flex items-center gap-2 rounded-full bg-[#FBAC07] hover:bg-[#E59B00] disabled:opacity-60 text-[#0A0A0A] text-base sm:text-lg font-semibold px-7 py-3 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Changes
          </button>
        </div>
      </form>

      {/* App Appearance & Account Card */}
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Appearance
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Toggle light or dark mode inside the workspace.
            </p>
          </div>
          <ThemeToggle />
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Session
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Sign out of your account on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="hex-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] hover:border-[#FBAC07] px-4 py-2 text-sm font-medium text-[var(--text-primary)] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
