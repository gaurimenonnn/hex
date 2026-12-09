import React from "react";

export function CompanyLogo({
  company,
  size = "sm",
}: {
  company: string;
  size?: "sm" | "md";
}) {
  if (!company) return null;
  const key = company.trim().toLowerCase();
  const iconClass = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1 text-xs sm:text-sm font-medium text-[var(--text-primary)]">
      <BrandMark name={key} className={iconClass} />
      <span>{company}</span>
    </span>
  );
}

export function BrandMark({
  name,
  className = "h-4 w-4",
}: {
  name: string;
  className?: string;
}) {
  if (name === "google") {
    return (
      <img
        src="/logos/google.webp"
        alt="Google"
        className={`${className} object-contain`}
      />
    );
  }
  if (name === "nvidia") {
    return (
      <img
        src="/logos/nvidia.webp"
        alt="NVIDIA"
        className={`${className} object-contain`}
      />
    );
  }
  if (name === "apple") {
    return (
      <img
        src="/logos/apple.svg"
        alt="Apple"
        className={`${className} object-contain dark:invert`}
      />
    );
  }
  if (name === "aws" || name === "amazon" || name === "amazon web services") {
    return (
      <img
        src="/logos/aws.webp"
        alt="AWS"
        className={`${className} object-contain`}
      />
    );
  }
  if (name === "microsoft") {
    return (
      <img
        src="/logos/microsoft.png"
        alt="Microsoft"
        className={`${className} object-contain`}
      />
    );
  }
  if (name === "datadog") {
    return (
      <img
        src="/logos/datadog.webp"
        alt="Datadog"
        className={`${className} object-contain`}
      />
    );
  }
  if (name === "salesforce") {
    return (
      <img
        src="/logos/salesforce.webp"
        alt="Salesforce"
        className={`${className} object-contain`}
      />
    );
  }
  if (name === "accenture") {
    return (
      <img
        src="/logos/accenture.png"
        alt="Accenture"
        className={`${className} object-contain`}
      />
    );
  }
  if (name === "goldman" || name === "goldman sachs") {
    return (
      <img
        src="/logos/goldman.webp"
        alt="Goldman Sachs"
        className={`${className} object-contain rounded-[2px]`}
      />
    );
  }
  if (name === "mckinsey" || name === "mckinsey & company") {
    return (
      <img
        src="/logos/mckinsey.webp"
        alt="McKinsey & Company"
        className={`${className} object-contain dark:brightness-0 dark:invert`}
      />
    );
  }
  if (name === "lockheed" || name === "lockheed martin") {
    return (
      <img
        src="/logos/lockheed.png"
        alt="Lockheed Martin"
        className={`${className} object-contain`}
      />
    );
  }

  return (
    <span className="h-2.5 w-2.5 rounded-full bg-[#FBAC07] inline-block shrink-0" />
  );
}
