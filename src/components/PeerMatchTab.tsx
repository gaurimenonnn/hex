"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  Award,
  Send,
  X,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { QUICK_INTRO_PROMPTS, ROLE_TRACKS } from "@/lib/gt-catalog";
import { VerifiedHexBadge } from "./HexLogo";
import { CompanyLogo } from "./CompanyLogo";
import { YellowJacketLoader } from "./YellowJacketLoader";
import { EmptyStateInvite } from "./EmptyStateInvite";
import type { DirectoryMentor } from "@/types/app";
import type { MentorVerificationVerdict } from "@/lib/gemini";

export function PeerMatchTab({
  currentUserId,
  mentors,
  selectedTrack,
  onSelectTrack,
  requestedMentorIds,
  onMatchCreated,
  onMentorVerified,
  onToast,
}: {
  currentUserId: string;
  mentors: DirectoryMentor[];
  selectedTrack: string;
  onSelectTrack: (track: string) => void;
  requestedMentorIds: Set<string>;
  onMatchCreated: () => Promise<void>;
  onMentorVerified: () => Promise<void>;
  onToast: (type: "success" | "error", text: string) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");

  // Intro request modal state
  const [activeMentor, setActiveMentor] = useState<DirectoryMentor | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<string>(
    QUICK_INTRO_PROMPTS[0]
  );
  const [customNote, setCustomNote] = useState("");
  const [sendingIntro, setSendingIntro] = useState(false);

  // Become a Verified Mentor drawer state
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [roleTrack, setRoleTrack] = useState<string>("SWE");
  const [company, setCompany] = useState("");
  const [headline, setHeadline] = useState("");
  const [experienceSummary, setExperienceSummary] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [verdict, setVerdict] = useState<MentorVerificationVerdict | null>(null);

  const filteredMentors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mentors.filter((m) => {
      const matchesTrack =
        selectedTrack === "All" || m.roleTrack === selectedTrack;
      const matchesQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.major.toLowerCase().includes(q) ||
        m.verifiedRole.toLowerCase().includes(q) ||
        m.company.toLowerCase().includes(q) ||
        m.headline.toLowerCase().includes(q);
      return matchesTrack && matchesQuery;
    });
  }, [mentors, selectedTrack, searchQuery]);

  async function handleSendIntro(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMentor) return;
    setSendingIntro(true);

    try {
      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mentorProfileId: activeMentor.id,
          promptTopic: selectedPrompt,
          customNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast("error", data.error || "Could not send intro request.");
        setSendingIntro(false);
        return;
      }

      await onMatchCreated();
      onToast("success", `Intro request sent to ${activeMentor.name}`);
      setActiveMentor(null);
      setCustomNote("");
      setSelectedPrompt(QUICK_INTRO_PROMPTS[0]);
    } catch {
      onToast("error", "Network error. Please try again.");
    } finally {
      setSendingIntro(false);
    }
  }

  async function handleVerifySubmit(e: React.FormEvent) {
    e.preventDefault();
    setVerifyError("");
    setVerdict(null);
    setVerifying(true);

    try {
      const formData = new FormData();
      formData.append("roleTrack", roleTrack);
      formData.append("company", company);
      formData.append("headline", headline);
      formData.append("experienceSummary", experienceSummary);
      formData.append("linkedinUrl", linkedinUrl);
      formData.append("portfolioUrl", portfolioUrl);
      formData.append("resumeText", resumeText);
      if (resumeFile) {
        formData.append("resumeFile", resumeFile);
      }

      const res = await fetch("/api/ai/verify-mentor", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || "Verification request failed.";
        setVerifyError(msg);
        onToast("error", msg);
        setVerifying(false);
        return;
      }

      setVerdict(data.verdict);
      if (data.verdict?.approved) {
        await onMentorVerified();
        onToast("success", "Verified! Your mentor profile is now live.");
      } else {
        onToast("error", "Additional evidence needed for mentor verification.");
      }
    } catch {
      const msg = "Network error during AI verification.";
      setVerifyError(msg);
      onToast("error", msg);
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
        <div className="max-w-xl">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
            Verified Peers
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] mt-1.5">
            Book 1-on-1 intros with vetted student mentors across top teams.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setVerdict(null);
            setVerifyError("");
            setVerifyOpen(true);
          }}
          className="hex-pill inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#FBAC07] hover:bg-[#E59B00] text-[#111111] text-base font-medium px-6 py-3 shrink-0 sm:ml-auto cursor-pointer"
        >
          <Award className="h-5 w-5" />
          Become a Verified Mentor
        </button>
      </div>

      {/* Search + Active Role Filter Chip (only shown when jumped from Discover Roles) */}
      {mentors.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 max-w-lg">
            <Search className="h-5 w-5 text-[var(--text-secondary)] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by company, role, major, or name..."
              className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] pl-12 pr-5 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#FBAC07] focus:outline-none"
            />
          </div>

          {selectedTrack !== "All" && (
            <button
              type="button"
              onClick={() => onSelectTrack("All")}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-dark-bg)] text-[var(--btn-dark-text)] px-4 py-2.5 text-sm font-medium cursor-pointer"
            >
              Role: {selectedTrack}
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Mentor Grid */}
      {mentors.length === 0 ? (
        <EmptyStateInvite
          title="No verified mentors here yet"
          description="Nobody has volunteered to be a mentor yet. Invite a friend who has interned in your target role, or be the first to get verified."
          primaryLabel="Become the First Mentor"
          onPrimaryAction={() => {
            setVerdict(null);
            setVerifyError("");
            setVerifyOpen(true);
          }}
          onToast={onToast}
        />
      ) : filteredMentors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-card)] p-10 text-center">
          <p className="text-base font-medium text-[var(--text-primary)] mb-1">
            No mentors match your search
          </p>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            Try clearing your search or invite a friend in this field.
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectTrack("All");
              setSearchQuery("");
            }}
            className="rounded-full border border-[var(--border-subtle)] px-5 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[#FBAC07] cursor-pointer"
          >
            Show All Mentors
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMentors.map((mentor, index) => {
            const isSelf = mentor.userId === currentUserId;
            const alreadyRequested = requestedMentorIds.has(mentor.id);
            const initials = mentor.name
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")
              .toUpperCase();

            return (
              <div
                key={mentor.id}
                className="hex-card animate-fade-up rounded-3xl border p-6 flex flex-col justify-between"
                style={{ animationDelay: `${Math.min(index * 35, 210)}ms` }}
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 rounded-full bg-[var(--hex-cream)] border border-[var(--hex-cream-border)] text-[var(--hex-gold-deep)] font-semibold text-sm flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-[var(--text-primary)]">
                          {mentor.name}
                        </h3>
                        <p className="text-sm text-[var(--text-secondary)]">
                          {mentor.major.split(" (")[0]}
                          {mentor.gradYear
                            ? ` · '${String(mentor.gradYear).slice(-2)}`
                            : ""}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <VerifiedHexBadge label={mentor.verifiedRole} />
                    {mentor.company && <CompanyLogo company={mentor.company} />}
                  </div>

                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {mentor.headline}
                  </p>

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                    {mentor.experienceSummary}
                  </p>
                </div>

                <div className="pt-4 mt-5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                  {mentor.linkedinUrl ? (
                    <a
                      href={mentor.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      LinkedIn
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs text-[var(--text-secondary)]">
                      Verified Peer
                    </span>
                  )}

                  {isSelf ? (
                    <span className="rounded-full border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
                      Your Profile
                    </span>
                  ) : alreadyRequested ? (
                    <span className="rounded-full bg-[#E6F4EA] px-3.5 py-1.5 text-xs font-semibold text-[#137333]">
                      Requested
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveMentor(mentor);
                        setSelectedPrompt(QUICK_INTRO_PROMPTS[0]);
                        setCustomNote("");
                      }}
                      className="hex-pill rounded-full bg-[#FBAC07] hover:bg-[#E59B00] text-[#141517] text-sm font-semibold px-4 py-1.5 cursor-pointer"
                    >
                      Request Intro
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Request Intro Modal */}
      {activeMentor && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="animate-scale-in w-full max-w-md rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                  Request intro with {activeMentor.name}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                  {activeMentor.verifiedRole}
                  {activeMentor.company ? ` · ${activeMentor.company}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveMentor(null)}
                className="rounded-full p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSendIntro} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                  Choose a conversation starter
                </label>
                <div className="flex flex-col gap-2">
                  {QUICK_INTRO_PROMPTS.map((prompt) => {
                    const active = selectedPrompt === prompt;
                    return (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => setSelectedPrompt(prompt)}
                        className={`rounded-2xl border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? "border-[#FBAC07] bg-[var(--hex-cream)] text-[var(--hex-gold-deep)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:border-[#FBAC07]"
                        }`}
                      >
                        {prompt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                  Short note (optional)
                </label>
                <textarea
                  rows={3}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Share your target timeline or a specific question..."
                  className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#FBAC07] focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveMentor(null)}
                  className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingIntro}
                  className="hex-pill inline-flex items-center gap-1.5 rounded-full bg-[#FBAC07] hover:bg-[#E59B00] disabled:opacity-60 text-[#141517] text-sm font-semibold px-5 py-2 cursor-pointer"
                >
                  {sendingIntro ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Send Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Become a Verified Mentor Drawer */}
      {verifyOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]">
          <div className="animate-slide-in-right w-full max-w-lg bg-[var(--bg-card)] h-full border-l border-[var(--border-subtle)] flex flex-col shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)]">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                    Become a Verified Mentor
                  </h2>
                  <VerifiedHexBadge label="AI Vetted" />
                </div>
                <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                  Submit proof of experience for instant AI verification.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVerifyOpen(false)}
                className="rounded-full p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {verifying ? (
                <YellowJacketLoader label="Reviewing your resume and experience..." />
              ) : (
                <>
                  {verifyError && (
                    <div className="flex items-start gap-2 rounded-2xl bg-[#FCE8E6] border border-[#F6AEA9] px-4 py-3 text-sm text-[#A50E0E]">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{verifyError}</span>
                    </div>
                  )}

                  {verdict && (
                    <div
                      className={`rounded-2xl border p-4 space-y-2 animate-scale-in ${
                        verdict.approved
                          ? "bg-[#E6F4EA] border-[#CEEAD6] text-[#137333]"
                          : "bg-[var(--hex-cream)] border-[var(--hex-cream-border)] text-[var(--hex-gold-deep)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                          {verdict.approved ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <AlertCircle className="h-4 w-4" />
                          )}
                          {verdict.approved
                            ? `Approved: ${verdict.verified_role}`
                            : "Not Yet Approved"}
                        </span>
                        <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-[#141517]">
                          {verdict.confidence_score}% confidence
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed">
                        {verdict.verification_summary}
                      </p>
                      {verdict.feedback && (
                        <p className="text-xs opacity-90">
                          <span className="font-semibold">Feedback: </span>
                          {verdict.feedback}
                        </p>
                      )}
                    </div>
                  )}

                  <form onSubmit={handleVerifySubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                          Role Track
                        </label>
                        <select
                          value={roleTrack}
                          onChange={(e) => setRoleTrack(e.target.value)}
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[#FBAC07] focus:outline-none"
                        >
                          {ROLE_TRACKS.map((track) => (
                            <option key={track} value={track}>
                              {track}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                          Company (optional)
                        </label>
                        <input
                          type="text"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="e.g., Google, NVIDIA, Stripe"
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#FBAC07] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                        1-Line Experience Headline
                      </label>
                      <input
                        type="text"
                        required
                        value={headline}
                        onChange={(e) => setHeadline(e.target.value)}
                        placeholder="e.g., Incoming SWE Intern · Former Product Co-op"
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#FBAC07] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                        Internships, Co-ops, or Shipped Projects
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={experienceSummary}
                        onChange={(e) => setExperienceSummary(e.target.value)}
                        placeholder="Briefly describe your concrete role, deliverables, and impact..."
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#FBAC07] focus:outline-none resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                          LinkedIn URL
                        </label>
                        <input
                          type="url"
                          value={linkedinUrl}
                          onChange={(e) => setLinkedinUrl(e.target.value)}
                          placeholder="https://linkedin.com/in/..."
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#FBAC07] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                          Portfolio / GitHub URL
                        </label>
                        <input
                          type="url"
                          value={portfolioUrl}
                          onChange={(e) => setPortfolioUrl(e.target.value)}
                          placeholder="https://..."
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#FBAC07] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                        Upload Resume PDF (optional)
                      </label>
                      <label className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[#FBAC07] px-4 py-3 text-sm text-[var(--text-secondary)] cursor-pointer transition-colors">
                        <Upload className="h-4 w-4 text-[#FBAC07]" />
                        <span>
                          {resumeFile
                            ? `Selected: ${resumeFile.name}`
                            : "Choose a PDF resume (max 5 MB)"}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          className="hidden"
                          onChange={(e) =>
                            setResumeFile(e.target.files?.[0] || null)
                          }
                        />
                      </label>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                        Or Paste Resume / Bullet Highlights
                      </label>
                      <textarea
                        rows={4}
                        value={resumeText}
                        onChange={(e) => setResumeText(e.target.value)}
                        placeholder="Paste relevant resume bullets or project details for AI vetting..."
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#FBAC07] focus:outline-none resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="hex-pill w-full rounded-full bg-[#FBAC07] hover:bg-[#E59B00] text-[#141517] text-base font-semibold py-3 px-5 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Submit for AI Verification
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
