import Link from "next/link";
import {
  ArrowUpRight,
  Sparkles,
  Users,
  CalendarClock,
  Briefcase,
} from "lucide-react";
import { HexLogo } from "@/components/HexLogo";
import { AppFooter } from "@/components/AppFooter";
import { CompanyMarquee } from "@/components/CompanyMarquee";
import { LandingOutcomes } from "@/components/LandingOutcomes";
import { LandingInteractive } from "@/components/LandingInteractive";
import { INDUSTRIES, TECH_ROLE_CATALOG } from "@/lib/gt-catalog";

const CAPABILITIES = [
  {
    num: "01",
    color: "#3D5AFE",
    icon: Sparkles,
    title: "AI Role Matcher",
    body: "Combine your major, target industries, and custom skills to surface concrete roles plus live Google Search intel.",
  },
  {
    num: "02",
    color: "#8338EC",
    icon: Users,
    title: "Verified Peers",
    body: "Request 15-minute intros with AI-vetted student mentors across software, consulting, finance, aerospace, and design.",
  },
  {
    num: "03",
    color: "#2EC4B6",
    icon: CalendarClock,
    title: "Mock Interviews",
    body: "Post a company with a visual weekly grid, swap mocks with peers, or launch an instant Gemini interview coach.",
  },
  {
    num: "04",
    color: "#FB5607",
    icon: Briefcase,
    title: "Career Toolkit",
    body: "Direct links to Big Resume, Interstride, CareerShift, GTConnect, historical employer data, and CoC resources.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col overflow-x-hidden">
      {/* Portfolio-Inspired Floating Rounded-Bottom Navbar */}
      <div className="sticky top-0 z-30 px-3 sm:px-6 bg-transparent">
        <header className="mx-auto max-w-[1240px] px-5 sm:px-8 h-[74px] bg-white/95 backdrop-blur border border-t-0 border-[#E8E8E8] rounded-b-[24px] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <Link href="/" aria-label="Hex home">
            <HexLogo size="md" />
          </Link>
          <div className="flex items-center gap-8">
            <a
              href="#outcomes"
              className="nav-underline hidden md:inline text-base font-medium text-[#666666] hover:text-[#111111] transition-colors"
            >
              Outcomes
            </a>
            <a
              href="#tracks"
              className="nav-underline hidden md:inline text-base font-medium text-[#666666] hover:text-[#111111] transition-colors"
            >
              Roles
            </a>
            <Link
              href="/auth"
              className="hex-pill rounded-full bg-[#111111] hover:bg-[#2A2A2A] text-white text-base font-medium px-6 py-2.5"
            >
              Sign in
            </Link>
          </div>
        </header>
      </div>

      <main className="flex-1 bg-white">
        {/* Hero with Polaroid Office Photos Flanking Centered Copy */}
        <section className="relative bg-white py-14 sm:py-20 lg:py-24 overflow-hidden">
          <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 xl:gap-10">
              {/* Left Polaroid Cluster (Desktop) */}
              <div className="hidden lg:flex lg:col-span-3 flex-col items-end justify-center select-none">
                <div className="bg-white p-2.5 pb-9 rounded-[4px] border border-[#E8E8E8] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.16)] w-[215px] xl:w-[245px] -rotate-[7deg] translate-x-3 hover:rotate-0 hover:scale-[1.03] hover:z-20 transition-transform duration-300">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F6F6F5]">
                    <img
                      src="/offices/google-office.jpg"
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <div className="bg-white p-2.5 pb-9 rounded-[4px] border border-[#E8E8E8] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.16)] w-[210px] xl:w-[240px] -mt-5 rotate-[5deg] -translate-x-2 hover:rotate-0 hover:scale-[1.03] hover:z-20 transition-transform duration-300">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F6F6F5]">
                    <img
                      src="/offices/nvidia-office.jpg"
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Centered Hero Copy on Pure White Background */}
              <div className="lg:col-span-6 relative z-10 mx-auto max-w-2xl text-center space-y-7 animate-fade-up">
                <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-semibold tracking-[-0.03em] text-[#111111] leading-[1.06]">
                  So you want to land your dream internship...
                  <span className="block text-[#666666] mt-2 font-medium">
                    but you&apos;re unsure of what role fits you?
                  </span>
                </h1>

                <p className="text-lg sm:text-xl text-[#444444] max-w-xl mx-auto leading-relaxed">
                  Navigate {TECH_ROLE_CATALOG.length} roles across{" "}
                  {INDUSTRIES.length} industries with AI matching, live Google
                  Search intel, verified mentors, and Gemini interview coaching.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <Link
                    href="/auth"
                    className="hex-pill inline-flex items-center gap-2.5 rounded-full bg-[#FBAC07] hover:bg-[#E59B00] text-[#111111] text-lg font-medium px-9 py-4"
                  >
                    Get started
                    <ArrowUpRight className="h-5 w-5" />
                  </Link>
                  <a
                    href="#tracks"
                    className="hex-pill inline-flex items-center rounded-full border border-[#E8E8E8] bg-white hover:border-[#111111] text-[#111111] text-lg font-medium px-7 py-4"
                  >
                    Explore roles
                  </a>
                </div>
              </div>

              {/* Right Polaroid Cluster (Desktop) */}
              <div className="hidden lg:flex lg:col-span-3 flex-col items-start justify-center select-none">
                <div className="bg-white p-2.5 pb-9 rounded-[4px] border border-[#E8E8E8] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.16)] w-[215px] xl:w-[245px] rotate-[6deg] -translate-x-3 hover:rotate-0 hover:scale-[1.03] hover:z-20 transition-transform duration-300">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F6F6F5]">
                    <img
                      src="/offices/microsoft-office.jpg"
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <div className="bg-white p-2.5 pb-9 rounded-[4px] border border-[#E8E8E8] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.16)] w-[210px] xl:w-[240px] -mt-5 -rotate-[5deg] translate-x-2 hover:rotate-0 hover:scale-[1.03] hover:z-20 transition-transform duration-300">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F6F6F5]">
                    <img
                      src="/offices/salesforce-tower.webp"
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile & Tablet Polaroid Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5 max-w-2xl mx-auto mt-12 lg:hidden select-none">
              {[
                { src: "/offices/google-office.jpg", tilt: "-rotate-3" },
                { src: "/offices/nvidia-office.jpg", tilt: "rotate-2" },
                { src: "/offices/microsoft-office.jpg", tilt: "-rotate-2" },
                { src: "/offices/salesforce-tower.webp", tilt: "rotate-3" },
              ].map((photo, idx) => (
                <div
                  key={idx}
                  className={`bg-white p-2 pb-6 rounded-[4px] border border-[#E8E8E8] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.14)] ${photo.tilt}`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F6F6F5]">
                    <img
                      src={photo.src}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Official Uploaded Company Logos Carousel (Slows on Hover) */}
        <CompanyMarquee />

        {/* Interactive Campus & Atlanta Outcomes */}
        <LandingOutcomes />

        {/* Colorful Visual Capabilities Strip */}
        <section className="border-t border-[#E8E8E8] py-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.num}
                    className="hex-card rounded-[20px] border p-7 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className="h-12 w-12 rounded-2xl flex items-center justify-center"
                        style={{ backgroundColor: `${cap.color}18` }}
                      >
                        <Icon className="h-6 w-6" style={{ color: cap.color }} />
                      </div>
                      <span
                        className="text-sm font-medium tracking-widest"
                        style={{ color: cap.color }}
                      >
                        {cap.num}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-[#111111]">
                      {cap.title}
                    </h3>
                    <p className="text-base text-[#555555] leading-relaxed">
                      {cap.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Colorful Interactive Role Deck */}
        <div id="tracks" className="border-t border-[#E8E8E8]">
          <LandingInteractive />
        </div>
      </main>

      <AppFooter />
    </div>
  );
}
