import React from "react";

export function HexLogo({
  size = "md",
  iconOnly = false,
}: {
  size?: "sm" | "md" | "lg";
  iconOnly?: boolean;
}) {
  if (iconOnly) {
    const iconSize = size === "sm" ? 26 : size === "lg" ? 40 : 32;
    return (
      <img
        src="/brand/hex-icon.png"
        alt="Hex"
        width={iconSize}
        height={iconSize}
        className="object-contain select-none"
      />
    );
  }

  const heightClass =
    size === "sm" ? "h-7" : size === "lg" ? "h-11" : "h-9";

  return (
    <img
      src="/brand/hex-logo.png"
      alt="Hex"
      className={`${heightClass} w-auto object-contain select-none`}
    />
  );
}

export function VerifiedHexBadge({ label = "AI Verified" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path d="M12 2L20.66 7V17L12 22L3.34 17V7L12 2Z" fill="#FBAC07" />
        <path
          d="M8.5 12.3L10.8 14.6L15.8 9.6"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {label}
    </span>
  );
}
