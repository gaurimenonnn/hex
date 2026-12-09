"use client";

import React, { useState } from "react";
import { X, ExternalLink, Copy, Check, MessageSquare, FileText, Map } from "lucide-react";
import {
  buildGeminiCoachPrompt,
  type GeminiCoachMode,
} from "@/lib/gemini-coach";

const MODES: { id: GeminiCoachMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "mock", label: "Mock Interviewer", icon: MessageSquare },
  { id: "resume", label: "Resume Coach", icon: FileText },
  { id: "roadmap", label: "30-Day Plan", icon: Map },
];

export function GeminiCoachModal({
  open,
  onClose,
  initialRole,
  initialCompany = "",
  initialMajor = "",
  initialInterviewType = "",
  onToast,
}: {
  open: boolean;
  onClose: () => void;
  initialRole: string;
  initialCompany?: string;
  initialMajor?: string;
  initialInterviewType?: string;
  onToast: (type: "success" | "error", text: string) => void;
}) {
  const [mode, setMode] = useState<GeminiCoachMode>("mock");
  const [role, setRole] = useState(initialRole);
  const [company, setCompany] = useState(initialCompany);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const promptText = buildGeminiCoachPrompt({
    mode,
    role: role.trim() || initialRole,
    company: company.trim() || undefined,
    major: initialMajor || undefined,
    interviewType: initialInterviewType || undefined,
  });

  async function handleCopyOnly() {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      onToast("success", "Prompt copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast("error", "Could not copy prompt.");
    }
  }

  async function handleLaunchGemini() {
    try {
      await navigator.clipboard.writeText(promptText);
      onToast("success", "Prompt copied — paste it into Gemini to start!");
    } catch {
      // still open Gemini even if clipboard blocked
    }
    window.open("https://gemini.google.com/app", "_blank", "noopener,noreferrer");
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="animate-scale-in w-full max-w-xl rounded-[22px] bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <img
              src="/logos/gemini.webp"
              alt="Gemini"
              className="h-7 w-7 object-contain"
            />
            <div>
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                Practice in Gemini
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Launch a tailored Gemini coach session in one click
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Mode Switcher */}
          <div className="grid grid-cols-3 gap-2">
            {MODES.map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`hex-pill flex items-center justify-center gap-2 rounded-2xl border py-2.5 px-3 text-sm font-medium cursor-pointer ${
                    active
                      ? "bg-[#3D5AFE] border-[#3D5AFE] text-white"
                      : "bg-[var(--bg-page)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="truncate">{m.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-base text-[var(--text-primary)] focus:border-[#3D5AFE] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                Company (optional)
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g., Google, NVIDIA, McKinsey"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[#3D5AFE] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-2">
              Prompt preview
            </p>
            <pre className="whitespace-pre-wrap font-sans text-sm text-[var(--text-primary)] bg-[var(--bg-page)] border border-[var(--border-subtle)] rounded-2xl p-4 max-h-48 overflow-y-auto leading-relaxed">
              {promptText}
            </pre>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={handleCopyOnly}
              className="hex-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[var(--border-strong)] text-[var(--text-primary)] text-sm sm:text-base font-medium px-5 py-2.5 cursor-pointer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[#06D6A0]" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? "Copied" : "Copy Prompt"}
            </button>

            <button
              type="button"
              onClick={handleLaunchGemini}
              className="hex-pill inline-flex items-center gap-2 rounded-full bg-[#3D5AFE] hover:bg-[#304FFE] text-white text-sm sm:text-base font-medium px-6 py-2.5 cursor-pointer"
            >
              Copy &amp; Open Gemini
              <ExternalLink className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
