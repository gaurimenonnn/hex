"use client";

import React, { useMemo, useState } from "react";
import {
  Eye,
  Copy,
  Download,
  ExternalLink,
  X,
  FileText,
  Mail,
  MessageSquare,
  BookOpen,
  Terminal,
  BarChart3,
  Globe2,
  Users,
  Search,
  Video,
  Compass,
} from "lucide-react";
import type { CareerResourceItem } from "@/types/app";

type ToolkitTab = "platforms" | "templates" | "coc";

export function CareerToolkitTab({
  userMajor,
  resources,
  onToast,
}: {
  userMajor: string;
  resources: CareerResourceItem[];
  onToast: (type: "success" | "error", text: string) => void;
}) {
  const isCoCMajor = useMemo(() => {
    const m = (userMajor || "").toLowerCase();
    return m.includes("computer science") || m.includes("computational media");
  }, [userMajor]);

  const [activeTab, setActiveTab] = useState<ToolkitTab>("platforms");
  const [previewItem, setPreviewItem] = useState<CareerResourceItem | null>(
    null
  );

  const portalLinks = useMemo(
    () => resources.filter((r) => r.category === "gt_link"),
    [resources]
  );

  const templates = useMemo(
    () =>
      resources.filter(
        (r) =>
          r.category === "resume" ||
          r.category === "cover_letter" ||
          r.category === "outreach"
      ),
    [resources]
  );

  const cocLinks = useMemo(
    () =>
      isCoCMajor ? resources.filter((r) => r.category === "coc_link") : [],
    [resources, isCoCMajor]
  );

  const activeItems =
    activeTab === "platforms"
      ? portalLinks
      : activeTab === "templates"
        ? templates
        : cocLinks;

  async function handleCopy(item: CareerResourceItem) {
    try {
      await navigator.clipboard.writeText(item.content);
      onToast("success", `Copied "${item.title}" to clipboard`);
    } catch {
      onToast("error", "Could not copy to clipboard.");
    }
  }

  function handleDownload(item: CareerResourceItem) {
    const blob = new Blob([item.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = item.fileName || `${item.slug}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast("success", `Downloaded ${item.fileName || item.title}`);
  }

  function ResourceIcon({ item }: { item: CareerResourceItem }) {
    const s = item.slug;
    if (s.includes("big-interview"))
      return <Video className="h-6 w-6 text-[#FBAC07]" />;
    if (s.includes("dashboard"))
      return <BarChart3 className="h-6 w-6 text-[#FBAC07]" />;
    if (s.includes("interstride"))
      return <Globe2 className="h-6 w-6 text-[#FBAC07]" />;
    if (s.includes("gtconnect"))
      return <Users className="h-6 w-6 text-[#FBAC07]" />;
    if (s.includes("careershift"))
      return <Search className="h-6 w-6 text-[#FBAC07]" />;
    if (s.includes("steppingblocks"))
      return <Compass className="h-6 w-6 text-[#FBAC07]" />;
    if (item.category === "resume")
      return <FileText className="h-6 w-6 text-[#FBAC07]" />;
    if (item.category === "cover_letter")
      return <Mail className="h-6 w-6 text-[#FBAC07]" />;
    if (item.category === "outreach")
      return <MessageSquare className="h-6 w-6 text-[#FBAC07]" />;
    if (item.category === "coc_link")
      return <Terminal className="h-6 w-6 text-[#FBAC07]" />;
    return <BookOpen className="h-6 w-6 text-[#FBAC07]" />;
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
          Career Toolkit
        </h1>
        <p className="text-base sm:text-lg text-[var(--text-secondary)] mt-1.5">
          Free campus career platforms, employer data dashboards, and ready-to-use templates.
        </p>
      </div>

      {/* Big Clean Tab Bar */}
      <div className="border-b border-[var(--border-subtle)] flex items-center gap-7 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("platforms")}
          className={`pb-3.5 text-base sm:text-lg font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === "platforms"
              ? "border-[#FBAC07] text-[var(--text-primary)]"
              : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          Career Platforms{" "}
          <span className="text-sm font-medium text-[var(--text-secondary)] ml-1">
            {portalLinks.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("templates")}
          className={`pb-3.5 text-base sm:text-lg font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === "templates"
              ? "border-[#FBAC07] text-[var(--text-primary)]"
              : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          Templates &amp; Scripts{" "}
          <span className="text-sm font-medium text-[var(--text-secondary)] ml-1">
            {templates.length}
          </span>
        </button>

        {isCoCMajor && cocLinks.length > 0 && (
          <button
            type="button"
            onClick={() => setActiveTab("coc")}
            className={`pb-3.5 text-base sm:text-lg font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === "coc"
                ? "border-[#FBAC07] text-[var(--text-primary)]"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            CoC Career Services{" "}
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              {cocLinks.length}
            </span>
          </button>
        )}
      </div>

      {/* Spacious Visual Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeItems.map((item) => {
          const isExternal =
            (item.category === "gt_link" || item.category === "coc_link") &&
            item.externalUrl;

          return (
            <div
              key={item.id}
              className="hex-card rounded-3xl border p-7 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-12 w-12 rounded-2xl border border-[var(--border-subtle)] flex items-center justify-center">
                    <ResourceIcon item={item} />
                  </div>
                  <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-1 text-xs sm:text-sm font-medium text-[var(--text-secondary)]">
                    {item.roleTrack}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1 text-xs sm:text-sm text-[var(--text-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-5 mt-6 border-t border-[var(--border-subtle)] flex items-center gap-2.5">
                {isExternal ? (
                  <a
                    href={item.externalUrl!}
                    target="_blank"
                    rel="noreferrer"
                    className="hex-pill inline-flex items-center gap-2 rounded-full bg-[#FBAC07] hover:bg-[#E59B00] text-[#0A0A0A] text-base font-semibold px-5 py-2.5"
                  >
                    Open Resource
                    <ExternalLink className="h-4 w-4" />
                  </a>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="hex-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[var(--border-strong)] text-[var(--text-primary)] text-sm sm:text-base font-medium px-4 py-2.5 cursor-pointer"
                    >
                      <Eye className="h-4 w-4" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="hex-pill inline-flex items-center gap-2 rounded-full bg-[var(--btn-dark-bg)] hover:bg-[var(--btn-dark-hover)] text-[var(--btn-dark-text)] text-sm sm:text-base font-medium px-4 py-2.5 cursor-pointer"
                    >
                      <Copy className="h-4 w-4" />
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(item)}
                      className="inline-flex items-center justify-center rounded-full border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-2.5 transition-colors cursor-pointer ml-auto"
                      aria-label={`Download ${item.title}`}
                      title="Download template"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="animate-scale-in w-full max-w-2xl max-h-[85vh] rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex flex-col shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border-subtle)]">
              <div>
                <h2 className="text-xl font-bold text-[var(--text-primary)]">
                  {previewItem.title}
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                  {previewItem.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-full p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-[var(--bg-page)]">
              <pre className="whitespace-pre-wrap font-sans text-sm sm:text-base text-[var(--text-primary)] leading-relaxed bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-6">
                {previewItem.content}
              </pre>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]">
              <button
                type="button"
                onClick={() => handleDownload(previewItem)}
                className="hex-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] text-base font-medium px-5 py-2.5 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Download .txt
              </button>
              <button
                type="button"
                onClick={() => handleCopy(previewItem)}
                className="hex-pill inline-flex items-center gap-2 rounded-full bg-[#FBAC07] hover:bg-[#E59B00] text-[#0A0A0A] text-base font-semibold px-6 py-2.5 cursor-pointer"
              >
                <Copy className="h-4 w-4" />
                Copy Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
