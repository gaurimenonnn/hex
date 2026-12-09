"use client";

import React, { useEffect, useState } from "react";
import { X, Globe, Calendar, Lightbulb, ExternalLink, AlertCircle } from "lucide-react";
import { YellowJacketLoader } from "./YellowJacketLoader";
import type { LiveRoleIntel } from "@/lib/gemini";

export function LiveIntelModal({
  target,
  onClose,
  onOpenGeminiCoach,
}: {
  target: { role: string; company?: string; industry?: string } | null;
  onClose: () => void;
  onOpenGeminiCoach?: (role: string, company?: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [intel, setIntel] = useState<LiveRoleIntel | null>(null);

  useEffect(() => {
    if (!target) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      setIntel(null);
      try {
        const res = await fetch("/api/ai/live-intel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(target),
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(data.error || "Could not fetch live search intel.");
          setLoading(false);
          return;
        }
        setIntel(data.intel);
      } catch {
        if (!cancelled) setError("Network error while searching live web data.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [target]);

  if (!target) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="animate-scale-in w-full max-w-2xl max-h-[88vh] rounded-[22px] bg-[var(--bg-card)] border border-[var(--border-subtle)] flex flex-col shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <img
              src="/logos/google.webp"
              alt="Google Search"
              className="h-6 w-6 object-contain"
            />
            <div>
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                Live Search Intel
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {target.company
                  ? `${target.company} · ${target.role}`
                  : target.role}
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

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <YellowJacketLoader label="Grounding with live Google Search..." />
          ) : error ? (
            <div className="flex items-start gap-3 rounded-2xl bg-[#FCE8E6] border border-[#F6AEA9] p-4 text-base text-[#A50E0E]">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          ) : intel ? (
            <>
              <p className="text-base sm:text-lg text-[var(--text-primary)] leading-relaxed">
                {intel.headline}
              </p>

              {/* Hiring Window */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 flex items-center gap-3">
                <span className="h-10 w-10 rounded-xl bg-[#2EC4B6]/15 text-[#2EC4B6] flex items-center justify-center shrink-0">
                  <Calendar className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                    Typical Recruiting Window
                  </p>
                  <p className="text-base font-medium text-[var(--text-primary)]">
                    {intel.hiringWindow}
                  </p>
                </div>
              </div>

              {/* Interview Loop */}
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-3">
                  Typical Interview Loop
                </p>
                <div className="space-y-2.5">
                  {intel.interviewRounds.map((round, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-3"
                    >
                      <span className="h-7 w-7 rounded-full bg-[#3D5AFE] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <span className="text-base text-[var(--text-primary)]">
                        {round}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Topics */}
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-2.5">
                  Frequently Tested Topics
                </p>
                <div className="flex flex-wrap gap-2">
                  {intel.keyTopics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-1.5 text-sm font-medium text-[var(--text-primary)]"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              {/* Insider Tip */}
              <div className="rounded-2xl border border-[#FBAC07]/40 bg-[#FBAC07]/10 p-4 flex items-start gap-3">
                <Lightbulb className="h-5 w-5 text-[#FBAC07] shrink-0 mt-0.5" />
                <p className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed">
                  {intel.insiderTip}
                </p>
              </div>

              {/* Live Google Search Citations */}
              {intel.sources.length > 0 && (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-2.5 inline-flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5" />
                    Grounded with Google Search
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {intel.sources.map((src) => (
                      <a
                        key={src.url}
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[#3D5AFE] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors"
                      >
                        <span className="max-w-[200px] truncate">{src.title}</span>
                        <ExternalLink className="h-3 w-3 text-[#3D5AFE]" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]">
          {onOpenGeminiCoach ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenGeminiCoach(target.role, target.company);
              }}
              className="hex-pill inline-flex items-center gap-2 rounded-full bg-[#3D5AFE] hover:bg-[#304FFE] text-white text-sm sm:text-base font-medium px-5 py-2.5 cursor-pointer"
            >
              <img
                src="/logos/gemini.webp"
                alt=""
                className="h-4 w-4 object-contain"
              />
              Practice this in Gemini
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--border-subtle)] px-5 py-2 text-sm sm:text-base font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
