"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Calendar,
  Trash2,
  X,
  Search,
  CheckCircle2,
  Mail,
  Loader2,
  Globe,
} from "lucide-react";
import { INDUSTRIES, MOCK_INTERVIEW_TYPES } from "@/lib/gt-catalog";
import { getIndustryTheme } from "@/lib/industry-colors";
import { CompanyLogo } from "./CompanyLogo";
import { AvailabilityGrid } from "./AvailabilityGrid";
import { EmptyStateInvite } from "./EmptyStateInvite";
import { LiveIntelModal } from "./LiveIntelModal";
import { GeminiCoachModal } from "./GeminiCoachModal";
import type { MockInterviewPostItem } from "@/types/app";

export function MockInterviewsTab({
  currentUserId,
  userMajor,
  defaultIndustries,
  posts,
  onRefreshPosts,
  onToast,
}: {
  currentUserId: string;
  userMajor: string;
  defaultIndustries: string[];
  posts: MockInterviewPostItem[];
  onRefreshPosts: () => Promise<void>;
  onToast: (type: "success" | "error", text: string) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState<string>("All");

  // Quick Google Search Interview Loop Lookup
  const [lookupCompany, setLookupCompany] = useState("");
  const [lookupRole, setLookupRole] = useState("");
  const [intelTarget, setIntelTarget] = useState<{
    role: string;
    company?: string;
    industry?: string;
  } | null>(null);
  const [coachTarget, setCoachTarget] = useState<{
    role: string;
    company?: string;
    interviewType?: string;
  } | null>(null);

  // Create Post Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [industry, setIndustry] = useState<string>(
    defaultIndustries[0] || INDUSTRIES[0]
  );
  const [interviewType, setInterviewType] = useState<string>(
    MOCK_INTERVIEW_TYPES[0]
  );
  const [notes, setNotes] = useState("");
  const [availabilitySlots, setAvailabilitySlots] = useState<string[]>([]);
  const [submittingPost, setSubmittingPost] = useState(false);

  // Accept & Schedule Modal
  const [bookingPost, setBookingPost] = useState<MockInterviewPostItem | null>(
    null
  );
  const [pickedSlot, setPickedSlot] = useState<string>("");
  const [bookingNote, setBookingNote] = useState("");
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      const matchesIndustry =
        selectedIndustry === "All" || p.industry === selectedIndustry;
      const matchesQuery =
        !q ||
        p.company.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.interviewType.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        p.notes.toLowerCase().includes(q);
      return matchesIndustry && matchesQuery;
    });
  }, [posts, selectedIndustry, searchQuery]);

  function handleQuickIntel(e: React.FormEvent) {
    e.preventDefault();
    if (!lookupRole.trim() && !lookupCompany.trim()) {
      onToast("error", "Enter a company or role to look up its interview loop.");
      return;
    }
    setIntelTarget({
      company: lookupCompany.trim() || undefined,
      role: lookupRole.trim() || "Internship",
    });
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (availabilitySlots.length === 0) {
      onToast("error", "Paint at least one available time slot on the grid.");
      return;
    }

    setSubmittingPost(true);
    try {
      const res = await fetch("/api/mock-interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company,
          role,
          industry,
          interviewType,
          notes,
          availabilitySlots,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast("error", data.error || "Could not create request.");
        setSubmittingPost(false);
        return;
      }

      await onRefreshPosts();
      onToast("success", `Posted mock interview request for ${company}`);
      setCreateOpen(false);
      setCompany("");
      setRole("");
      setNotes("");
      setAvailabilitySlots([]);
    } catch {
      onToast("error", "Network error. Please try again.");
    } finally {
      setSubmittingPost(false);
    }
  }

  async function handleDeletePost(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/mock-interviews/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        onToast("error", data.error || "Could not delete post.");
        return;
      }
      await onRefreshPosts();
      onToast("success", "Mock interview request deleted");
    } catch {
      onToast("error", "Network error while deleting post.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleBookSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingPost || !pickedSlot) {
      onToast("error", "Pick a highlighted time slot on the calendar.");
      return;
    }

    setSubmittingBooking(true);
    try {
      const res = await fetch(`/api/mock-interviews/${bookingPost.id}/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selectedSlot: pickedSlot,
          note: bookingNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast("error", data.error || "Could not schedule mock interview.");
        setSubmittingBooking(false);
        return;
      }

      await onRefreshPosts();
      onToast(
        "success",
        `Scheduled with ${bookingPost.authorName} for ${pickedSlot}`
      );
      setBookingPost(null);
      setPickedSlot("");
      setBookingNote("");
    } catch {
      onToast("error", "Network error while scheduling.");
    } finally {
      setSubmittingBooking(false);
    }
  }

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
        <div className="max-w-xl">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
            Mock Interview Finder
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] mt-1.5">
            Swap 1-on-1 mocks with peers, pull live Google Search interview intel, or practice solo in Gemini.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center lg:justify-end gap-3 shrink-0 lg:ml-auto">
          <button
            type="button"
            onClick={() =>
              setCoachTarget({
                role: lookupRole.trim() || "Internship",
                company: lookupCompany.trim() || undefined,
              })
            }
            className="hex-pill inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[#3D5AFE] px-5 py-3 text-base font-medium text-[var(--text-primary)] cursor-pointer"
          >
            <img
              src="/logos/gemini.webp"
              alt=""
              className="h-4 w-4 object-contain"
            />
            Practice in Gemini
          </button>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="hex-pill inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#FBAC07] hover:bg-[#E59B00] text-[#111111] text-base font-medium px-6 py-3 cursor-pointer"
          >
            <Plus className="h-5 w-5" />
            Post Mock Request
          </button>
        </div>
      </div>

      {/* Live Google Search Interview Loop Lookup Bar */}
      <form
        onSubmit={handleQuickIntel}
        className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6 flex flex-col lg:flex-row items-stretch lg:items-center gap-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      >
        <div className="flex items-center gap-2.5 shrink-0">
          <img
            src="/logos/google.webp"
            alt="Google Search"
            className="h-6 w-6 object-contain"
          />
          <span className="text-base font-medium text-[var(--text-primary)]">
            Live Interview Loop Intel
          </span>
        </div>

        <input
          type="text"
          value={lookupCompany}
          onChange={(e) => setLookupCompany(e.target.value)}
          placeholder="Company (e.g., NVIDIA, McKinsey)"
          className="flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#3D5AFE] focus:outline-none"
        />
        <input
          type="text"
          value={lookupRole}
          onChange={(e) => setLookupRole(e.target.value)}
          placeholder="Role (e.g., APM Intern, SWE Intern)"
          className="flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#3D5AFE] focus:outline-none"
        />

        <button
          type="submit"
          className="hex-pill inline-flex items-center justify-center gap-2 rounded-full bg-[#3D5AFE] hover:bg-[#304FFE] text-white text-base font-medium px-6 py-2.5 cursor-pointer shrink-0"
        >
          <Globe className="h-4 w-4" />
          Search Loop
        </button>
      </form>

      {/* Search & Industry Filter (only shown once live posts exist) */}
      {posts.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-lg">
            <Search className="h-5 w-5 text-[var(--text-secondary)] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company, role, format, or student..."
              className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] pl-12 pr-5 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#3D5AFE] focus:outline-none"
            />
          </div>

          <select
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value)}
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-3 text-base text-[var(--text-primary)] focus:border-[#3D5AFE] focus:outline-none sm:max-w-xs"
          >
            <option value="All">All Industries</option>
            {INDUSTRIES.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Open Mock Interview Requests Grid */}
      {posts.length === 0 ? (
        <EmptyStateInvite
          title="No open mock interview requests yet"
          description="Nobody has posted a mock interview request yet. Invite a friend to practice together, post the first request, or practice solo with Gemini above."
          primaryLabel="Post the First Request"
          onPrimaryAction={() => setCreateOpen(true)}
          onToast={onToast}
        />
      ) : filteredPosts.length === 0 ? (
        <div className="rounded-[22px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-card)] p-10 text-center">
          <p className="text-base font-medium text-[var(--text-primary)] mb-1">
            No open mock requests match this filter
          </p>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            Try clearing filters or post a request for your target company.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedIndustry("All");
              setSearchQuery("");
            }}
            className="rounded-full border border-[var(--border-subtle)] px-5 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPosts.map((post) => {
            const isAuthor = post.authorId === currentUserId;
            const myBooking = post.bookings.find(
              (b) => b.partnerId === currentUserId
            );
            const theme = getIndustryTheme(post.industry);

            return (
              <div
                key={post.id}
                className="hex-card rounded-[22px] border overflow-hidden flex flex-col justify-between"
              >
                <div
                  className="px-6 py-4 flex flex-wrap items-center justify-between gap-2"
                  style={{ backgroundColor: theme.softBg }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <CompanyLogo company={post.company} size="md" />
                    <span
                      className="rounded-full px-3 py-0.5 text-xs sm:text-sm font-medium"
                      style={{
                        backgroundColor: theme.accent,
                        color: theme.pillText,
                      }}
                    >
                      {post.interviewType}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {post.industry}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3.5">
                    <div>
                      <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                        {post.role}
                      </h3>
                      <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                        Posted by{" "}
                        <span className="font-medium text-[var(--text-primary)]">
                          {post.authorName}
                        </span>
                        {post.authorMajor
                          ? ` · ${post.authorMajor.split(" (")[0]}`
                          : ""}
                      </p>
                    </div>

                    {post.notes && (
                      <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                        {post.notes}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#FBAC07] shrink-0" />
                      {post.availabilitySlots.slice(0, 4).map((slot) => (
                        <span
                          key={slot}
                          className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1 text-xs sm:text-sm font-medium text-[var(--text-primary)]"
                        >
                          {slot}
                        </span>
                      ))}
                      {post.availabilitySlots.length > 4 && (
                        <span className="text-xs text-[var(--text-secondary)]">
                          +{post.availabilitySlots.length - 4} more
                        </span>
                      )}
                    </div>

                    {/* Google Search Intel + Gemini Practice quick buttons */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setIntelTarget({
                            company: post.company,
                            role: post.role,
                            industry: post.industry,
                          })
                        }
                        className="hex-pill inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[#3D5AFE] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[var(--text-primary)] cursor-pointer"
                      >
                        <Globe className="h-3.5 w-3.5 text-[#3D5AFE]" />
                        Live Intel
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setCoachTarget({
                            company: post.company,
                            role: post.role,
                            interviewType: post.interviewType,
                          })
                        }
                        className="hex-pill inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[#8338EC] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[var(--text-primary)] cursor-pointer"
                      >
                        <img
                          src="/logos/gemini.webp"
                          alt=""
                          className="h-3.5 w-3.5 object-contain"
                        />
                        Practice in Gemini
                      </button>
                    </div>

                    {isAuthor && post.bookings.length > 0 && (
                      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 space-y-2">
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          Scheduled Partners ({post.bookings.length})
                        </p>
                        {post.bookings.map((b) => (
                          <div
                            key={b.id}
                            className="flex flex-wrap items-center justify-between gap-2 text-sm"
                          >
                            <span className="text-[var(--text-primary)] font-medium">
                              {b.partnerName} · {b.selectedSlot}
                            </span>
                            <a
                              href={`mailto:${b.partnerEmail}?subject=Hex%20Mock%20Interview:%20${encodeURIComponent(post.company)}`}
                              className="inline-flex items-center gap-1 text-[#3D5AFE] hover:underline font-medium"
                            >
                              <Mail className="h-3.5 w-3.5" />
                              Email
                            </a>
                          </div>
                        ))}
                      </div>
                    )}

                    {!isAuthor && myBooking && (
                      <div className="rounded-2xl bg-[#E6F4EA] border border-[#CEEAD6] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm text-[#137333]">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <CheckCircle2 className="h-4 w-4" />
                          Scheduled for {myBooking.selectedSlot}
                        </span>
                        <a
                          href={`mailto:${post.authorEmail}?subject=Hex%20Mock%20Interview:%20${encodeURIComponent(post.company)}`}
                          className="inline-flex items-center gap-1 font-medium underline"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Email {post.authorName.split(" ")[0]}
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                    <span className="text-sm text-[var(--text-secondary)]">
                      {post.bookings.length === 0
                        ? "Open for partners"
                        : `${post.bookings.length} booked · still open`}
                    </span>

                    {isAuthor ? (
                      <button
                        type="button"
                        disabled={deletingId === post.id}
                        onClick={() => handleDeletePost(post.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#F6AEA9] bg-[#FCE8E6] hover:bg-[#FAD2CF] text-[#A50E0E] text-sm font-medium px-4 py-2 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete Request
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setBookingPost(post);
                          setPickedSlot("");
                          setBookingNote("");
                        }}
                        className="hex-pill rounded-full bg-[#FBAC07] hover:bg-[#E59B00] text-[#111111] text-sm sm:text-base font-medium px-5 py-2 cursor-pointer"
                      >
                        {myBooking ? "Book Another Slot" : "Accept & Schedule"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Mock Interview Post Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="animate-scale-in w-full max-w-2xl max-h-[90vh] rounded-[22px] bg-[var(--bg-card)] border border-[var(--border-subtle)] flex flex-col shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border-subtle)]">
              <div>
                <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                  Post a Mock Interview Request
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Your post stays open until you delete it, so multiple peers can practice with you.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-full p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleCreatePost}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                    Target Company
                  </label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g., Google, NVIDIA, McKinsey"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-base text-[var(--text-primary)] focus:border-[#3D5AFE] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                    Target Role
                  </label>
                  <input
                    type="text"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g., SWE Intern, Business Analyst"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-base text-[var(--text-primary)] focus:border-[#3D5AFE] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                    Industry
                  </label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-base text-[var(--text-primary)] focus:border-[#3D5AFE] focus:outline-none"
                  >
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                    Interview Format
                  </label>
                  <select
                    value={interviewType}
                    onChange={(e) => setInterviewType(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-base text-[var(--text-primary)] focus:border-[#3D5AFE] focus:outline-none"
                  >
                    {MOCK_INTERVIEW_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                  Practice Focus (optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., 30 min swap each way, behavioral + case study"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-base text-[var(--text-primary)] focus:border-[#3D5AFE] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium text-[var(--text-primary)]">
                    Set Your Availability (Required)
                  </label>
                  {availabilitySlots.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setAvailabilitySlots([])}
                      className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Clear grid
                    </button>
                  )}
                </div>
                <AvailabilityGrid
                  mode="edit"
                  selectedSlots={availabilitySlots}
                  onChangeSlots={setAvailabilitySlots}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-base font-medium text-[var(--text-secondary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPost}
                  className="hex-pill inline-flex items-center gap-2 rounded-full bg-[#FBAC07] hover:bg-[#E59B00] disabled:opacity-60 text-[#111111] text-base font-medium px-6 py-2.5 cursor-pointer"
                >
                  {submittingPost && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Publish Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Accept & Schedule Modal */}
      {bookingPost && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="animate-scale-in w-full max-w-2xl max-h-[90vh] rounded-[22px] bg-[var(--bg-card)] border border-[var(--border-subtle)] flex flex-col shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border-subtle)]">
              <div>
                <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                  Schedule Mock with {bookingPost.authorName}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  {bookingPost.company} · {bookingPost.role} ({bookingPost.interviewType})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingPost(null)}
                className="rounded-full p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleBookSubmit}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                  Pick a time from {bookingPost.authorName.split(" ")[0]}&apos;s availability
                </label>
                <AvailabilityGrid
                  mode="pick"
                  selectedSlots={pickedSlot ? [pickedSlot] : []}
                  availableSlots={bookingPost.availabilitySlots}
                  bookedSlots={bookingPost.bookings.map((b) => b.selectedSlot)}
                  onPickSlot={(slot) => setPickedSlot(slot)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                  Quick note or Meet/Zoom link (optional)
                </label>
                <input
                  type="text"
                  value={bookingNote}
                  onChange={(e) => setBookingNote(e.target.value)}
                  placeholder="e.g., Excited to practice! I can send a Google Meet invite."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2.5 text-base text-[var(--text-primary)] focus:border-[#3D5AFE] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingPost(null)}
                  className="rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-base font-medium text-[var(--text-secondary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingBooking || !pickedSlot}
                  className="hex-pill inline-flex items-center gap-2 rounded-full bg-[#FBAC07] hover:bg-[#E59B00] disabled:opacity-50 text-[#111111] text-base font-medium px-6 py-2.5 cursor-pointer"
                >
                  {submittingBooking && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Confirm Mock Interview
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Google Search Intel Modal */}
      <LiveIntelModal
        target={intelTarget}
        onClose={() => setIntelTarget(null)}
        onOpenGeminiCoach={(r, c) => setCoachTarget({ role: r, company: c })}
      />

      {/* Practice in Gemini Coach Modal */}
      <GeminiCoachModal
        open={Boolean(coachTarget)}
        onClose={() => setCoachTarget(null)}
        initialRole={coachTarget?.role || "Internship"}
        initialCompany={coachTarget?.company}
        initialMajor={userMajor}
        initialInterviewType={coachTarget?.interviewType}
        onToast={onToast}
      />
    </div>
  );
}
