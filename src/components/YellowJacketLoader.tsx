"use client";

import React from "react";

export function YellowJacketLoader({
  label = "Loading...",
  compact = false,
}: {
  label?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-center gap-3 ${
        compact ? "py-4" : "py-7"
      }`}
      role="status"
      aria-live="polite"
    >
      {/* Minimal geometric Yellow Jacket in exact #FBAC07 logo yellow */}
      <svg
        width="44"
        height="34"
        viewBox="0 0 64 48"
        fill="none"
        className="animate-jacket-bob shrink-0"
        aria-hidden="true"
      >
        {/* Minimal Left Wing */}
        <g className="animate-wing-l">
          <path
            d="M28 20L10 8L18 22Z"
            fill="#FBF9E1"
            stroke="#FBAC07"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>

        {/* Minimal Right Wing */}
        <g className="animate-wing-r">
          <path
            d="M36 20L54 8L46 22Z"
            fill="#FBF9E1"
            stroke="#FBAC07"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>

        {/* Geometric Hex-inspired Body */}
        <path
          d="M32 10L41 19V33L32 42L23 33V19L32 10Z"
          fill="#FBAC07"
        />

        {/* Two Clean Stripes */}
        <rect x="24" y="21" width="16" height="3.2" rx="1.6" fill="#141517" />
        <rect x="25.5" y="28.5" width="13" height="3.2" rx="1.6" fill="#141517" />
      </svg>

      {label && (
        <p className="text-sm font-medium text-[var(--text-secondary)]">
          {label}
        </p>
      )}
    </div>
  );
}
