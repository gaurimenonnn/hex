"use client";

import React from "react";
import { Share2 } from "lucide-react";

export function EmptyStateInvite({
  title,
  description,
  primaryLabel,
  onPrimaryAction,
  onToast,
}: {
  title: string;
  description: string;
  primaryLabel: string;
  onPrimaryAction: () => void;
  onToast: (type: "success" | "error", text: string) => void;
}) {
  async function handleShare() {
    const shareUrl =
      typeof window !== "undefined" ? window.location.origin : "";
    const shareText =
      "Join me on Hex to explore career tracks, swap mock interviews, and mentor other students!";

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Hex",
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard if user cancels or share fails
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      onToast("success", "Invite link copied. Send it to a friend!");
    } catch {
      onToast("error", "Could not copy invite link.");
    }
  }

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-8 py-16 text-center max-w-2xl mx-auto">
      {/* Minimal geometric sad hex graphic */}
      <div className="flex justify-center mb-6">
        <svg
          width="92"
          height="92"
          viewBox="0 0 80 80"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M40 6L69.44 23V57L40 74L10.56 57V23L40 6Z"
            stroke="#FBAC07"
            strokeWidth="3"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="30" cy="36" r="3.4" fill="currentColor" className="text-[var(--text-primary)]" />
          <circle cx="50" cy="36" r="3.4" fill="currentColor" className="text-[var(--text-primary)]" />
          <path
            d="M29 52C32 47 48 47 51 52"
            stroke="currentColor"
            className="text-[var(--text-primary)]"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2.5">
        {title}
      </h3>
      <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-md mx-auto mb-8">
        {description}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3.5">
        <button
          type="button"
          onClick={handleShare}
          className="hex-pill inline-flex items-center gap-2 rounded-full bg-[#FBAC07] hover:bg-[#E59B00] text-[#0A0A0A] text-base font-semibold px-7 py-3.5 cursor-pointer"
        >
          <Share2 className="h-5 w-5" />
          Invite a Friend
        </button>

        <button
          type="button"
          onClick={onPrimaryAction}
          className="hex-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[var(--border-strong)] text-[var(--text-primary)] text-base font-medium px-7 py-3.5 cursor-pointer"
        >
          {primaryLabel}
        </button>
      </div>
    </div>
  );
}
