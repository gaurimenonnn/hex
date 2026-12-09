"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Compass,
  Users,
  FileText,
  CalendarClock,
  Inbox,
  User as UserIcon,
} from "lucide-react";
import { HexLogo } from "./HexLogo";
import { ThemeToggle } from "./ThemeToggle";
import { AppFooter } from "./AppFooter";
import { DiscoverRolesTab } from "./DiscoverRolesTab";
import { PeerMatchTab } from "./PeerMatchTab";
import { MockInterviewsTab } from "./MockInterviewsTab";
import { CareerToolkitTab } from "./CareerToolkitTab";
import { ProfileTab } from "./ProfileTab";
import { OnboardingModal } from "./OnboardingModal";
import { MyMatchesDrawer } from "./MyMatchesDrawer";
import { ToastContainer, type ToastMessage } from "./Toast";
import type {
  AppUser,
  CareerResourceItem,
  DirectoryMentor,
  IncomingMatchItem,
  MockInterviewPostItem,
  SentMatchItem,
} from "@/types/app";

type TabId = "discover" | "peers" | "mocks" | "toolkit" | "profile";

export function WorkspaceApp({
  initialUser,
  initialMentors,
  initialResources,
  initialSentMatches,
  initialIncomingMatches,
  initialMockPosts,
}: {
  initialUser: AppUser;
  initialMentors: DirectoryMentor[];
  initialResources: CareerResourceItem[];
  initialSentMatches: SentMatchItem[];
  initialIncomingMatches: IncomingMatchItem[];
  initialMockPosts: MockInterviewPostItem[];
}) {
  const router = useRouter();
  const [user, setUser] = useState<AppUser>(initialUser);
  const [activeTab, setActiveTab] = useState<TabId>("discover");
  const [selectedPeerTrack, setSelectedPeerTrack] = useState<string>("All");
  const [mentors, setMentors] = useState<DirectoryMentor[]>(initialMentors);
  const [sentMatches, setSentMatches] =
    useState<SentMatchItem[]>(initialSentMatches);
  const [incomingMatches, setIncomingMatches] = useState<IncomingMatchItem[]>(
    initialIncomingMatches
  );
  const [mockPosts, setMockPosts] =
    useState<MockInterviewPostItem[]>(initialMockPosts);
  const [matchesOpen, setMatchesOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("hex-theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    return () => {
      document.documentElement.classList.remove("dark");
    };
  }, []);

  const pushToast = useCallback((type: "success" | "error", text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshMentors = useCallback(async () => {
    const res = await fetch("/api/mentors");
    if (res.ok) {
      const data = await res.json();
      setMentors(data.mentors || []);
    }
  }, []);

  const refreshMatches = useCallback(async () => {
    const res = await fetch("/api/matches");
    if (res.ok) {
      const data = await res.json();
      setSentMatches(data.sent || []);
      setIncomingMatches(data.incoming || []);
    }
  }, []);

  const refreshMockPosts = useCallback(async () => {
    const res = await fetch("/api/mock-interviews");
    if (res.ok) {
      const data = await res.json();
      setMockPosts(data.posts || []);
    }
  }, []);

  async function handleUpdateMatchStatus(
    id: string,
    status: "Accepted" | "Declined"
  ) {
    const res = await fetch(`/api/matches/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await refreshMatches();
      pushToast("success", `Intro request marked as ${status}`);
    } else {
      pushToast("error", "Could not update match status.");
    }
  }

  async function handleLogout() {
    document.documentElement.classList.remove("dark");
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  function handleFindPeerForTrack(track: string) {
    setSelectedPeerTrack(track || "All");
    setActiveTab("peers");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const requestedMentorIds = useMemo(
    () =>
      new Set(
        sentMatches
          .filter((m) => m.status === "Pending" || m.status === "Accepted")
          .map((m) => m.mentorProfileId)
      ),
    [sentMatches]
  );

  const totalMatchCount = sentMatches.length + incomingMatches.length;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
      {/* Portfolio-Inspired Floating Rounded-Bottom Top Navbar */}
      <div className="sticky top-0 z-30 px-3 sm:px-6 bg-transparent">
        <header className="mx-auto max-w-[1240px] px-5 sm:px-8 h-[74px] bg-[var(--bg-card)]/95 backdrop-blur border border-t-0 border-[var(--border-subtle)] rounded-b-[24px] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-7">
            <button
              type="button"
              onClick={() => setActiveTab("discover")}
              className="cursor-pointer"
              aria-label="Hex workspace"
            >
              <HexLogo size="md" />
            </button>

            <nav className="hidden md:flex items-center gap-2">
              <TabButton
                active={activeTab === "discover"}
                onClick={() => setActiveTab("discover")}
                icon={<Compass className="h-4 w-4" />}
                label="Discover"
              />
              <TabButton
                active={activeTab === "peers"}
                onClick={() => setActiveTab("peers")}
                icon={<Users className="h-4 w-4" />}
                label="Peers"
              />
              <TabButton
                active={activeTab === "mocks"}
                onClick={() => setActiveTab("mocks")}
                icon={<CalendarClock className="h-4 w-4" />}
                label="Mocks"
              />
              <TabButton
                active={activeTab === "toolkit"}
                onClick={() => setActiveTab("toolkit")}
                icon={<FileText className="h-4 w-4" />}
                label="Toolkit"
              />
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMatchesOpen(true)}
              className="hex-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[var(--border-strong)] px-4 py-2 text-sm sm:text-base font-medium text-[var(--text-primary)] cursor-pointer"
            >
              <Inbox className="h-4 w-4 text-[#FBAC07]" />
              <span className="hidden sm:inline">Matches</span>
              {totalMatchCount > 0 && (
                <span className="rounded-full bg-[#FBAC07] text-[#111111] px-2 py-0.5 text-xs font-semibold">
                  {totalMatchCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`hex-pill inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm sm:text-base font-medium cursor-pointer ${
                activeTab === "profile"
                  ? "bg-[var(--btn-dark-bg)] border-[var(--btn-dark-bg)] text-[var(--btn-dark-text)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
              }`}
              title="Profile & Settings"
            >
              <UserIcon className="h-4 w-4" />
              <span className="hidden sm:inline max-w-[130px] truncate">
                {user.name}
              </span>
            </button>
          </div>
        </header>
      </div>

      {/* Main Workspace */}
      <main className="flex-1 mx-auto w-full max-w-[1200px] px-5 sm:px-8 pt-8 pb-28 md:py-12">
        {activeTab === "discover" && (
          <DiscoverRolesTab
            defaultMajor={user.major}
            defaultIndustries={user.industries}
            onFindPeerForTrack={handleFindPeerForTrack}
            onToast={pushToast}
          />
        )}

        {activeTab === "peers" && (
          <PeerMatchTab
            currentUserId={user.id}
            mentors={mentors}
            selectedTrack={selectedPeerTrack}
            onSelectTrack={setSelectedPeerTrack}
            requestedMentorIds={requestedMentorIds}
            onMatchCreated={refreshMatches}
            onMentorVerified={refreshMentors}
            onToast={pushToast}
          />
        )}

        {activeTab === "mocks" && (
          <MockInterviewsTab
            currentUserId={user.id}
            userMajor={user.major}
            defaultIndustries={user.industries}
            posts={mockPosts}
            onRefreshPosts={refreshMockPosts}
            onToast={pushToast}
          />
        )}

        {activeTab === "toolkit" && (
          <CareerToolkitTab
            userMajor={user.major}
            resources={initialResources}
            onToast={pushToast}
          />
        )}

        {activeTab === "profile" && (
          <ProfileTab
            user={user}
            onUserUpdated={(updated) => setUser(updated)}
            onLogout={handleLogout}
            onToast={pushToast}
          />
        )}
      </main>

      <div className="hidden md:block">
        <AppFooter />
      </div>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-[var(--bg-card)]/95 backdrop-blur border-t border-[var(--border-subtle)] px-2 py-2.5"
      >
        <div className="grid grid-cols-4 gap-1">
          <MobileTabButton
            active={activeTab === "discover"}
            onClick={() => {
              setActiveTab("discover");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            icon={<Compass className="h-5 w-5" />}
            label="Discover"
          />
          <MobileTabButton
            active={activeTab === "peers"}
            onClick={() => {
              setActiveTab("peers");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            icon={<Users className="h-5 w-5" />}
            label="Peers"
          />
          <MobileTabButton
            active={activeTab === "mocks"}
            onClick={() => {
              setActiveTab("mocks");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            icon={<CalendarClock className="h-5 w-5" />}
            label="Mocks"
          />
          <MobileTabButton
            active={activeTab === "toolkit"}
            onClick={() => {
              setActiveTab("toolkit");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            icon={<FileText className="h-5 w-5" />}
            label="Toolkit"
          />
        </div>
      </nav>

      {!user.onboarded && (
        <OnboardingModal
          user={user}
          onCompleted={(updated) => {
            setUser(updated);
            pushToast("success", "Profile saved! Welcome to Hex.");
          }}
        />
      )}

      <MyMatchesDrawer
        open={matchesOpen}
        onClose={() => setMatchesOpen(false)}
        sent={sentMatches}
        incoming={incomingMatches}
        onUpdateStatus={handleUpdateMatchStatus}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

function MobileTabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-xs font-medium transition-colors cursor-pointer ${
        active
          ? "bg-[var(--btn-dark-bg)] text-[var(--btn-dark-text)]"
          : "text-[var(--text-secondary)]"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`hex-pill inline-flex items-center gap-2 rounded-full px-5 py-2 text-base font-medium whitespace-nowrap cursor-pointer ${
        active
          ? "bg-[var(--btn-dark-bg)] text-[var(--btn-dark-text)]"
          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
