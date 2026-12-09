"use client";

import React, { useState } from "react";
import { X, Clock, CheckCircle2, XCircle, Mail } from "lucide-react";
import type { IncomingMatchItem, SentMatchItem } from "@/types/app";

export function MyMatchesDrawer({
  open,
  onClose,
  sent,
  incoming,
  onUpdateStatus,
}: {
  open: boolean;
  onClose: () => void;
  sent: SentMatchItem[];
  incoming: IncomingMatchItem[];
  onUpdateStatus: (id: string, status: "Accepted" | "Declined") => Promise<void>;
}) {
  const [tab, setTab] = useState<"sent" | "incoming">("sent");
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!open) return null;

  async function handleAction(id: string, status: "Accepted" | "Declined") {
    setBusyId(id);
    try {
      await onUpdateStatus(id, status);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]">
      <div className="animate-slide-in-right w-full max-w-md bg-[var(--bg-card)] h-full border-l border-[var(--border-subtle)] flex flex-col shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)]">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              My Matches
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Track your peer intro requests
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Close matches drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {incoming.length > 0 && (
          <div className="px-6 pt-4">
            <div className="grid grid-cols-2 rounded-full border border-[var(--border-subtle)] p-1">
              <button
                type="button"
                onClick={() => setTab("sent")}
                className={`rounded-full py-1.5 text-sm font-medium cursor-pointer ${
                  tab === "sent"
                    ? "bg-[var(--btn-dark-bg)] text-[var(--btn-dark-text)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                Sent ({sent.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("incoming")}
                className={`rounded-full py-1.5 text-sm font-medium cursor-pointer ${
                  tab === "incoming"
                    ? "bg-[var(--btn-dark-bg)] text-[var(--btn-dark-text)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                Incoming ({incoming.length})
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {tab === "sent" ? (
            sent.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-8 text-center">
                <p className="text-base font-medium text-[var(--text-primary)] mb-1">
                  No intro requests yet
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  Browse verified peers and request a 15-minute chat.
                </p>
              </div>
            ) : (
              sent.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-base font-semibold text-[var(--text-primary)]">
                        {item.mentorName}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {item.mentorRole} · {item.mentorMajor.split(" (")[0]}
                      </p>
                    </div>
                    <StatusPill status={item.status} />
                  </div>

                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]">
                    <span className="font-semibold">Topic: </span>
                    {item.promptTopic}
                    {item.customNote && (
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {item.customNote}
                      </p>
                    )}
                  </div>

                  {item.status === "Accepted" && item.mentorEmail && (
                    <a
                      href={`mailto:${item.mentorEmail}?subject=Hex%20Intro:%20${encodeURIComponent(item.promptTopic)}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--hex-gold-deep)] hover:underline"
                    >
                      <Mail className="h-4 w-4 text-[#FBAC07]" />
                      Email {item.mentorEmail}
                    </a>
                  )}
                </div>
              ))
            )
          ) : (
            incoming.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-base font-semibold text-[var(--text-primary)]">
                      {item.requesterName}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {item.requesterMajor || "Student"}
                      {item.requesterGradYear
                        ? ` · '${String(item.requesterGradYear).slice(-2)}`
                        : ""}
                    </p>
                  </div>
                  <StatusPill status={item.status} />
                </div>

                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]">
                  <span className="font-semibold">Topic: </span>
                  {item.promptTopic}
                  {item.customNote && (
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {item.customNote}
                    </p>
                  )}
                </div>

                {item.status === "Pending" && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleAction(item.id, "Accepted")}
                      className="hex-pill flex-1 rounded-full bg-[#FBAC07] hover:bg-[#E59B00] text-[#141517] text-sm font-semibold py-2 cursor-pointer disabled:opacity-50"
                    >
                      Accept Intro
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleAction(item.id, "Declined")}
                      className="rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-sm font-medium px-4 py-2 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Decline
                    </button>
                  </div>
                )}

                {item.status === "Accepted" && (
                  <a
                    href={`mailto:${item.requesterEmail}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--hex-gold-deep)] hover:underline"
                  >
                    <Mail className="h-4 w-4 text-[#FBAC07]" />
                    Reply to {item.requesterEmail}
                  </a>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  if (status === "Accepted") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EA] px-2.5 py-0.5 text-xs font-medium text-[#137333]">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Accepted
      </span>
    );
  }
  if (status === "Declined") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE8E6] px-2.5 py-0.5 text-xs font-medium text-[#A50E0E]">
        <XCircle className="h-3.5 w-3.5" />
        Declined
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--hex-cream)] border border-[var(--hex-cream-border)] px-2.5 py-0.5 text-xs font-medium text-[var(--hex-gold-deep)]">
      <Clock className="h-3.5 w-3.5" />
      Pending
    </span>
  );
}
