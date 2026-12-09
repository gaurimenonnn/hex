"use client";

import React, { useMemo, useState } from "react";
import {
  Sparkles,
  ArrowRight,
  Check,
  AlertCircle,
  GraduationCap,
  Search,
  Plus,
  X,
  Globe,
  Code2,
  Briefcase,
  TrendingUp,
  Rocket,
  HeartPulse,
  Leaf,
  Cpu,
  Palette,
  Scale,
} from "lucide-react";
import {
  INDUSTRIES,
  MAJORS,
  SKILL_CHIPS,
  TECH_ROLE_CATALOG,
} from "@/lib/gt-catalog";
import { getIndustryTheme, getSkillPillColor } from "@/lib/industry-colors";
import { YellowJacketLoader } from "./YellowJacketLoader";
import { LiveIntelModal } from "./LiveIntelModal";
import { GeminiCoachModal } from "./GeminiCoachModal";
import type { RecommendedRole } from "@/lib/gemini";

function IndustryIcon({
  industry,
  className = "h-5 w-5",
}: {
  industry: string;
  className?: string;
}) {
  switch (industry) {
    case "Tech & Software":
      return <Code2 className={className} />;
    case "Consulting & Strategy":
      return <Briefcase className={className} />;
    case "Finance & Quant":
      return <TrendingUp className={className} />;
    case "Aerospace & Defense":
      return <Rocket className={className} />;
    case "Healthcare & Biotech":
      return <HeartPulse className={className} />;
    case "Energy & Sustainability":
      return <Leaf className={className} />;
    case "Hardware & Manufacturing":
      return <Cpu className={className} />;
    case "Design, Architecture & Media":
      return <Palette className={className} />;
    default:
      return <Scale className={className} />;
  }
}

function MatchScoreRing({ score, color }: { score: number; color: string }) {
  const clamped = Math.max(0, Math.min(100, score));
  const r = 22;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative h-14 w-14 flex items-center justify-center shrink-0">
      <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="4.5"
        />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="4.5"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-sm font-semibold text-[var(--text-primary)]">
        {clamped}%
      </span>
    </div>
  );
}

export function DiscoverRolesTab({
  defaultMajor,
  defaultIndustries,
  onFindPeerForTrack,
  onToast,
}: {
  defaultMajor: string;
  defaultIndustries: string[];
  onFindPeerForTrack: (track: string) => void;
  onToast: (type: "success" | "error", text: string) => void;
}) {
  const [subView, setSubView] = useState<"ai" | "atlas">("ai");

  const [major, setMajor] = useState<string>(defaultMajor || MAJORS[0]);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>(
    defaultIndustries.length > 0 ? defaultIndustries : ["Tech & Software"]
  );
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    "User Empathy",
    "Data Storytelling",
  ]);
  const [customSkills, setCustomSkills] = useState<string[]>([]);
  const [customSkillInput, setCustomSkillInput] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [results, setResults] = useState<RecommendedRole[]>([]);

  // Live Google Search Intel & Gemini Coach modals
  const [intelTarget, setIntelTarget] = useState<{
    role: string;
    company?: string;
    industry?: string;
  } | null>(null);
  const [coachTarget, setCoachTarget] = useState<{
    role: string;
    company?: string;
  } | null>(null);

  const [atlasMajor, setAtlasMajor] = useState<string>("All");
  const [atlasIndustry, setAtlasIndustry] = useState<string>(
    defaultIndustries.length === 1 ? defaultIndustries[0] : "All"
  );
  const [atlasQuery, setAtlasQuery] = useState("");

  function toggleIndustry(ind: string) {
    setSelectedIndustries((prev) =>
      prev.includes(ind) ? prev.filter((i) => i !== ind) : [...prev, ind]
    );
  }

  function toggleSkill(skill: string) {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  }

  function handleAddCustomSkill() {
    const cleaned = customSkillInput.trim();
    if (!cleaned) return;
    const exists =
      selectedSkills.some((s) => s.toLowerCase() === cleaned.toLowerCase()) ||
      customSkills.some((s) => s.toLowerCase() === cleaned.toLowerCase());
    if (exists) {
      setCustomSkillInput("");
      return;
    }
    setCustomSkills((prev) => [...prev, cleaned]);
    setSelectedSkills((prev) => [...prev, cleaned]);
    setCustomSkillInput("");
  }

  function removeCustomSkill(skill: string) {
    setCustomSkills((prev) => prev.filter((s) => s !== skill));
    setSelectedSkills((prev) => prev.filter((s) => s !== skill));
  }

  async function handleRunMatcher(e: React.FormEvent) {
    e.preventDefault();
    setAiError("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/recommend-roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          major,
          industries: selectedIndustries,
          skills: selectedSkills,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || "Could not generate recommendations.";
        setAiError(msg);
        onToast("error", msg);
        setLoading(false);
        return;
      }

      setResults(data.roles || []);
      onToast(
        "success",
        `Found ${(data.roles || []).length} tailored career roles`
      );
    } catch {
      const msg = "Network error while contacting AI recommender.";
      setAiError(msg);
      onToast("error", msg);
    } finally {
      setLoading(false);
    }
  }

  const filteredAtlas = useMemo(() => {
    const q = atlasQuery.trim().toLowerCase();
    return TECH_ROLE_CATALOG.filter((role) => {
      const matchesIndustry =
        atlasIndustry === "All" || role.industry === atlasIndustry;
      const matchesMajor =
        atlasMajor === "All" ||
        role.bestFitMajors.some(
          (m) => m.toLowerCase() === atlasMajor.toLowerCase()
        );
      const matchesQuery =
        !q ||
        role.title.toLowerCase().includes(q) ||
        role.industry.toLowerCase().includes(q) ||
        role.track.toLowerCase().includes(q) ||
        role.summary.toLowerCase().includes(q) ||
        role.bestFitMajors.some((m) => m.toLowerCase().includes(q)) ||
        role.keySkills.some((s) => s.toLowerCase().includes(q));
      return matchesIndustry && matchesMajor && matchesQuery;
    });
  }, [atlasIndustry, atlasMajor, atlasQuery]);

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header + Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
        <div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
            Discover Roles
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] mt-1.5">
            Match your major and skills across {TECH_ROLE_CATALOG.length} career tracks, with live Google Search intel.
          </p>
        </div>

        <div className="inline-flex rounded-full bg-[var(--bg-card)] p-1.5 border border-[var(--border-subtle)] self-start">
          <button
            type="button"
            onClick={() => setSubView("ai")}
            className={`hex-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm sm:text-base font-medium cursor-pointer ${
              subView === "ai"
                ? "bg-[var(--btn-dark-bg)] text-[var(--btn-dark-text)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Sparkles className="h-4 w-4 text-[#FBAC07]" />
            AI Matcher
          </button>
          <button
            type="button"
            onClick={() => setSubView("atlas")}
            className={`hex-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm sm:text-base font-medium cursor-pointer ${
              subView === "atlas"
                ? "bg-[var(--btn-dark-bg)] text-[var(--btn-dark-text)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <GraduationCap className="h-4 w-4 text-[#FBAC07]" />
            Explore All ({TECH_ROLE_CATALOG.length})
          </button>
        </div>
      </div>

      {subView === "ai" ? (
        <div className="space-y-7">
          {/* Spacious Visual AI Input Panel */}
          <form
            onSubmit={handleRunMatcher}
            className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 space-y-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-base font-medium text-[var(--text-primary)] mb-2">
                  Major
                </label>
                <select
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-3 text-base text-[var(--text-primary)] focus:border-[#3D5AFE] focus:outline-none"
                >
                  {MAJORS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-base font-medium text-[var(--text-primary)] mb-2">
                  Optional Note
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g., Interested in aviation, M&A, or AI systems"
                  className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#3D5AFE] focus:outline-none"
                />
              </div>
            </div>

            {/* Colorful Interactive Industry Tiles */}
            <div>
              <label className="block text-base font-medium text-[var(--text-primary)] mb-3">
                Target Industries ({selectedIndustries.length} selected)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {INDUSTRIES.map((ind) => {
                  const active = selectedIndustries.includes(ind);
                  const theme = getIndustryTheme(ind);
                  return (
                    <button
                      key={ind}
                      type="button"
                      onClick={() => toggleIndustry(ind)}
                      style={
                        active
                          ? {
                              backgroundColor: theme.softBg,
                              borderColor: theme.accent,
                            }
                          : undefined
                      }
                      className={`hex-pill flex items-center gap-3 rounded-2xl border p-3.5 text-left cursor-pointer ${
                        active
                          ? "text-[var(--text-primary)]"
                          : "bg-[var(--bg-page)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <span
                        className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: active ? theme.accent : theme.softBg,
                          color: active ? theme.pillText : theme.accent,
                        }}
                      >
                        <IndustryIcon industry={ind} className="h-4 w-4" />
                      </span>
                      <span className="text-sm sm:text-base font-medium leading-tight">
                        {ind}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Colorful Portfolio-Style Skill Pills + Custom Skill Entry */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-base font-medium text-[var(--text-primary)]">
                  Skills &amp; Interests ({selectedSkills.length} selected)
                </label>
                {selectedSkills.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSkills([]);
                      setCustomSkills([]);
                    }}
                    className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5 mb-4">
                {SKILL_CHIPS.map((skill, idx) => {
                  const active = selectedSkills.includes(skill);
                  const pillColor = getSkillPillColor(idx);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      style={
                        active
                          ? {
                              backgroundColor: pillColor.bg,
                              color: pillColor.fg,
                              borderColor: pillColor.bg,
                            }
                          : undefined
                      }
                      className={`hex-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm sm:text-base font-medium cursor-pointer border ${
                        active
                          ? ""
                          : "bg-[var(--bg-page)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      {active && <Check className="h-4 w-4" />}
                      {skill}
                    </button>
                  );
                })}

                {customSkills.map((skill, idx) => {
                  const pillColor = getSkillPillColor(SKILL_CHIPS.length + idx);
                  return (
                    <span
                      key={skill}
                      style={{
                        backgroundColor: pillColor.bg,
                        color: pillColor.fg,
                        borderColor: pillColor.bg,
                      }}
                      className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm sm:text-base font-medium border"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeCustomSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        className="hover:opacity-75 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </span>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 max-w-lg">
                <input
                  type="text"
                  value={customSkillInput}
                  onChange={(e) => setCustomSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCustomSkill();
                    }
                  }}
                  placeholder="Add custom skill (e.g., SolidWorks, DCF, Rust)"
                  className="flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#3D5AFE] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomSkill}
                  className="hex-pill inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-strong)] px-5 py-2.5 text-base font-medium text-[var(--text-primary)] cursor-pointer"
                >
                  <Plus className="h-4 w-4 text-[#FBAC07]" />
                  Add skill
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="submit"
                disabled={loading}
                className="hex-pill inline-flex items-center gap-2.5 rounded-full bg-[#FBAC07] hover:bg-[#E59B00] disabled:opacity-60 text-[#111111] text-base sm:text-lg font-medium px-8 py-3.5 cursor-pointer"
              >
                <Sparkles className="h-5 w-5" />
                {loading ? "Matching..." : "Match My Roles"}
              </button>
            </div>
          </form>

          {aiError && (
            <div className="flex items-start gap-3 rounded-2xl bg-[#FCE8E6] border border-[#F6AEA9] px-5 py-4 text-base text-[#A50E0E]">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{aiError}</span>
            </div>
          )}

          {loading && (
            <div className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-card)]">
              <YellowJacketLoader label="Matching roles across your selected industries..." />
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {results.map((role, idx) => {
                const theme = getIndustryTheme(role.industry);
                return (
                  <div
                    key={`${role.title}-${idx}`}
                    className="hex-card animate-fade-up rounded-[22px] border overflow-hidden flex flex-col justify-between"
                    style={{ animationDelay: `${idx * 60}ms` }}
                  >
                    {/* Colorful Top Header Band */}
                    <div
                      className="px-7 py-4 flex items-center justify-between gap-3"
                      style={{ backgroundColor: theme.softBg }}
                    >
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs sm:text-sm font-medium"
                        style={{
                          backgroundColor: theme.accent,
                          color: theme.pillText,
                        }}
                      >
                        <IndustryIcon industry={role.industry} className="h-3.5 w-3.5" />
                        {role.industry}
                      </span>
                      <MatchScoreRing score={role.matchScore} color={theme.accent} />
                    </div>

                    <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
                      <div className="space-y-4">
                        <h3 className="text-2xl font-semibold text-[var(--text-primary)] leading-tight">
                          {role.title}
                        </h3>

                        <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                          {role.summary}
                        </p>

                        <ul className="space-y-2.5">
                          {role.whyMajorFits.slice(0, 2).map((reason, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2.5 text-base text-[var(--text-primary)] leading-relaxed"
                            >
                              <Check
                                className="h-5 w-5 shrink-0 mt-0.5"
                                style={{ color: theme.accent }}
                              />
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="flex flex-wrap gap-2 pt-1">
                          {role.keySkills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-1 text-sm font-medium text-[var(--text-primary)]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Interactive Actions: Google Search Intel + Gemini Coach + Peer Match */}
                      <div className="pt-5 border-t border-[var(--border-subtle)] space-y-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setIntelTarget({
                                role: role.title,
                                industry: role.industry,
                              })
                            }
                            className="hex-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[#3D5AFE] px-4 py-2 text-sm font-medium text-[var(--text-primary)] cursor-pointer"
                          >
                            <Globe className="h-4 w-4 text-[#3D5AFE]" />
                            Live Search Intel
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setCoachTarget({ role: role.title })
                            }
                            className="hex-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[#8338EC] px-4 py-2 text-sm font-medium text-[var(--text-primary)] cursor-pointer"
                          >
                            <img
                              src="/logos/gemini.webp"
                              alt=""
                              className="h-4 w-4 object-contain"
                            />
                            Practice in Gemini
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onFindPeerForTrack(role.mentorFilterTrack)}
                          className="inline-flex items-center gap-2 text-base font-medium text-[var(--text-primary)] hover:text-[#FBAC07] transition-colors cursor-pointer"
                        >
                          Find a Verified Peer in this Role
                          <ArrowRight className="h-4 w-4 text-[#FBAC07]" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Colorful Cross-Industry Role Directory */
        <div className="space-y-6">
          <div className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
            <div className="relative flex-1">
              <Search className="h-5 w-5 text-[var(--text-secondary)] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={atlasQuery}
                onChange={(e) => setAtlasQuery(e.target.value)}
                placeholder="Search roles, industries, or majors..."
                className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] pl-12 pr-4 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#3D5AFE] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={atlasIndustry}
                onChange={(e) => setAtlasIndustry(e.target.value)}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-5 py-3 text-base text-[var(--text-primary)] focus:border-[#3D5AFE] focus:outline-none"
              >
                <option value="All">All Industries</option>
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>

              <select
                value={atlasMajor}
                onChange={(e) => setAtlasMajor(e.target.value)}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-5 py-3 text-base text-[var(--text-primary)] focus:border-[#3D5AFE] focus:outline-none"
              >
                <option value="All">All Majors</option>
                {MAJORS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              {defaultMajor && atlasMajor !== defaultMajor && (
                <button
                  type="button"
                  onClick={() => setAtlasMajor(defaultMajor)}
                  className="hex-pill shrink-0 rounded-full bg-[#FBAC07] hover:bg-[#E59B00] text-[#111111] text-sm sm:text-base font-medium px-5 py-3 cursor-pointer"
                >
                  My Major
                </button>
              )}
            </div>
          </div>

          {filteredAtlas.length === 0 ? (
            <div className="rounded-[22px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center">
              <p className="text-lg font-medium text-[var(--text-primary)] mb-1">
                No exact catalog match
              </p>
              <p className="text-base text-[var(--text-secondary)] mb-5">
                Clear filters or run the AI Matcher for custom recommendations.
              </p>
              <button
                type="button"
                onClick={() => {
                  setAtlasIndustry("All");
                  setAtlasMajor("All");
                  setAtlasQuery("");
                }}
                className="rounded-full border border-[var(--border-subtle)] px-6 py-2.5 text-base font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAtlas.map((role) => {
                const theme = getIndustryTheme(role.industry);
                return (
                  <div
                    key={role.id}
                    className="hex-card rounded-[20px] border overflow-hidden flex flex-col justify-between"
                  >
                    <div
                      className="px-6 py-3.5 flex items-center justify-between"
                      style={{ backgroundColor: theme.softBg }}
                    >
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs sm:text-sm font-medium"
                        style={{
                          backgroundColor: theme.accent,
                          color: theme.pillText,
                        }}
                      >
                        <IndustryIcon industry={role.industry} className="h-3.5 w-3.5" />
                        {role.industry}
                      </span>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <h3 className="text-xl font-semibold text-[var(--text-primary)] leading-snug">
                          {role.title}
                        </h3>
                        <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                          {role.summary}
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {role.bestFitMajors.slice(0, 4).map((m) => {
                            const isUserMajor =
                              defaultMajor &&
                              m.toLowerCase() === defaultMajor.toLowerCase();
                            return (
                              <span
                                key={m}
                                className={`rounded-full px-3 py-1 text-xs sm:text-sm font-medium ${
                                  isUserMajor
                                    ? "bg-[var(--btn-dark-bg)] text-[var(--btn-dark-text)]"
                                    : "border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                                }`}
                              >
                                {m.split(" (")[0]}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setIntelTarget({
                                role: role.title,
                                industry: role.industry,
                              })
                            }
                            title="Live Google Search Intel"
                            className="hex-pill inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[#3D5AFE] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                          >
                            <Globe className="h-3.5 w-3.5 text-[#3D5AFE]" />
                            Intel
                          </button>

                          <button
                            type="button"
                            onClick={() => setCoachTarget({ role: role.title })}
                            title="Practice in Gemini"
                            className="hex-pill inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[#8338EC] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                          >
                            <img
                              src="/logos/gemini.webp"
                              alt=""
                              className="h-3.5 w-3.5 object-contain"
                            />
                            Gemini
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onFindPeerForTrack(role.mentorFilterTrack)
                          }
                          className="inline-flex items-center gap-1 text-sm font-medium text-[var(--text-primary)] hover:text-[#FBAC07] transition-colors cursor-pointer"
                        >
                          Peers
                          <ArrowRight className="h-4 w-4 text-[#FBAC07]" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Google Search Grounding Live Intel Modal */}
      <LiveIntelModal
        target={intelTarget}
        onClose={() => setIntelTarget(null)}
        onOpenGeminiCoach={(role, company) => setCoachTarget({ role, company })}
      />

      {/* Practice in Gemini Coach Modal */}
      <GeminiCoachModal
        open={Boolean(coachTarget)}
        onClose={() => setCoachTarget(null)}
        initialRole={coachTarget?.role || "Tech Intern"}
        initialCompany={coachTarget?.company}
        initialMajor={major}
        onToast={onToast}
      />
    </div>
  );
}
