"use client";

import React, { useRef } from "react";

const OFFICIAL_LOGOS = [
  { name: "Google", src: "/logos/google.webp", heightClass: "h-7 sm:h-8" },
  { name: "NVIDIA", src: "/logos/nvidia.webp", heightClass: "h-7 sm:h-8" },
  { name: "Apple", src: "/logos/apple.svg", heightClass: "h-7 sm:h-8" },
  { name: "AWS", src: "/logos/aws.webp", heightClass: "h-7 sm:h-8" },
  { name: "Microsoft", src: "/logos/microsoft.png", heightClass: "h-7 sm:h-8" },
  { name: "Goldman Sachs", src: "/logos/goldman.webp", heightClass: "h-9 sm:h-10 rounded-[3px]" },
  { name: "McKinsey & Company", src: "/logos/mckinsey.webp", heightClass: "h-8 sm:h-9" },
  { name: "Lockheed Martin", src: "/logos/lockheed.png", heightClass: "h-9 sm:h-10" },
  { name: "Datadog", src: "/logos/datadog.webp", heightClass: "h-8 sm:h-9" },
  { name: "Salesforce", src: "/logos/salesforce.webp", heightClass: "h-9 sm:h-10" },
  { name: "Accenture", src: "/logos/accenture.png", heightClass: "h-7 sm:h-8" },
];

export function CompanyMarquee() {
  const trackRef = useRef<HTMLDivElement | null>(null);

  function setSpeed(rate: number) {
    const el = trackRef.current;
    if (!el) return;
    const animations = el.getAnimations();
    for (const anim of animations) {
      anim.updatePlaybackRate(rate);
    }
  }

  return (
    <section className="border-y border-[#E8E8E8] py-9 bg-white">
      <div className="mx-auto max-w-6xl px-6 mb-6 text-center">
        <p className="text-xs sm:text-sm font-medium uppercase tracking-[0.14em] text-[#777777]">
          Target companies &amp; campus recruiting networks
        </p>
      </div>

      <div
        className="relative overflow-hidden"
        onMouseEnter={() => setSpeed(0.28)}
        onMouseLeave={() => setSpeed(1)}
      >
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-24 z-10"
          style={{
            background:
              "linear-gradient(to right, #ffffff 0%, rgba(255,255,255,0) 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-24 z-10"
          style={{
            background:
              "linear-gradient(to left, #ffffff 0%, rgba(255,255,255,0) 100%)",
          }}
        />

        <div ref={trackRef} className="marquee-track items-center">
          {[...OFFICIAL_LOGOS, ...OFFICIAL_LOGOS].map((logo, idx) => (
            <div
              key={`${logo.name}-${idx}`}
              className="inline-flex items-center justify-center px-10 sm:px-12 py-2 shrink-0"
              title={logo.name}
            >
              <img
                src={logo.src}
                alt={logo.name}
                className={`${logo.heightClass} w-auto object-contain opacity-90 hover:opacity-100 transition-opacity`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
