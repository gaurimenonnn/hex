import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HexLogo } from "./HexLogo";

export function AppFooter() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-page)] py-8">
      <div className="mx-auto max-w-6xl px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-sm text-[var(--text-secondary)]">
          <HexLogo size="sm" />
          <span className="hidden sm:inline text-[var(--border-subtle)]">/</span>
          <p className="leading-relaxed">
            Copyright (c) 2026 with ❤️ by{" "}
            <a
              href="https://gaurimenon.com"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[var(--text-primary)] underline decoration-[var(--border-subtle)] underline-offset-4 hover:decoration-[#FBAC07] transition-colors"
            >
              Gauri Menon
            </a>{" "}
            and{" "}
            <a
              href="https://geminiatgt.org"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[var(--text-primary)] underline decoration-[var(--border-subtle)] underline-offset-4 hover:decoration-[#FBAC07] transition-colors"
            >
              Gemini Campus Club
            </a>
            .
          </p>
        </div>

        <div className="flex items-center gap-5">
          <Link
            href="/privacy"
            className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Privacy
          </Link>
          <a
            href="https://forms.gle/Sjb9ic87p2r6o1nr8"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--text-primary)] hover:text-[#FBAC07] transition-colors"
          >
            Feedback
            <ArrowUpRight className="h-3.5 w-3.5 text-[#FBAC07]" />
          </a>
        </div>
      </div>
    </footer>
  );
}
