import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { HexLogo } from "@/components/HexLogo";
import { AppFooter } from "@/components/AppFooter";

export const metadata = {
  title: "Privacy Policy | Hex",
  description: "Privacy Policy for Hex career discovery and peer-matching platform.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col">
      <div className="sticky top-0 z-30 px-3 sm:px-6 bg-transparent">
        <header className="mx-auto max-w-[1240px] px-5 sm:px-8 h-[74px] bg-white/95 backdrop-blur border border-t-0 border-[#E8E8E8] rounded-b-[24px] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <Link href="/" aria-label="Hex home">
            <HexLogo size="md" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm sm:text-base font-medium text-[#555555] hover:text-[#111111] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Hex
          </Link>
        </header>
      </div>

      <main className="flex-1 mx-auto max-w-3xl px-6 py-14 sm:py-18 space-y-8">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#777777] mb-2">
            Legal
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#111111]">
            Privacy Policy
          </h1>
          <p className="text-sm text-[#666666] mt-2">
            Last updated: December 2026
          </p>
        </div>

        <section className="space-y-3 text-base text-[#333333] leading-relaxed">
          <h2 className="text-xl font-semibold text-[#111111]">
            1. Information We Collect
          </h2>
          <p>
            When you sign in to Hex using Google OAuth or email and password, we
            receive only the basic account details needed to create your profile:
            your name, email address, and verified email status. During
            onboarding, you may also provide your major, graduation year, target
            industries, career goals, and optional skills.
          </p>
          <p>
            If you choose to apply as a verified peer mentor or post a mock
            interview request, we store the experience summary, links, resume
            text, and weekly availability slots you voluntarily submit.
          </p>
        </section>

        <section className="space-y-3 text-base text-[#333333] leading-relaxed">
          <h2 className="text-xl font-semibold text-[#111111]">
            2. How We Use Information
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Authenticate your session securely using HTTP-only cookies.</li>
            <li>
              Generate personalized internship and new-grad role recommendations
              using the Google Gemini API.
            </li>
            <li>
              Evaluate optional mentor verification submissions and publish
              approved mentor profiles in the peer directory.
            </li>
            <li>
              Connect you with peers for 1-on-1 introductions and mock interview
              scheduling.
            </li>
          </ul>
          <p>
            We do not sell your personal information, serve ads, or share your
            Google account data with third-party data brokers.
          </p>
        </section>

        <section className="space-y-3 text-base text-[#333333] leading-relaxed">
          <h2 className="text-xl font-semibold text-[#111111]">
            3. AI Processing &amp; Third-Party Services
          </h2>
          <p>
            Hex uses the Google Gemini API (including optional Google Search
            Grounding for public recruiting timelines) to power role matching,
            live interview loop intelligence, and mentor verification. Only the
            prompt fields relevant to your request are sent to the Gemini API.
          </p>
        </section>

        <section className="space-y-3 text-base text-[#333333] leading-relaxed">
          <h2 className="text-xl font-semibold text-[#111111]">
            4. Data Retention &amp; Contact
          </h2>
          <p>
            This deployment is an active review replica of the Hex pilot. You
            can update your profile preferences or delete open mock interview
            requests directly inside the app at any time. For data deletion
            requests or privacy questions, contact us via the{" "}
            <a
              href="https://forms.gle/Sjb9ic87p2r6o1nr8"
              target="_blank"
              rel="noreferrer"
              className="text-[#3D5AFE] underline underline-offset-4"
            >
              Hex feedback form
            </a>{" "}
            or visit{" "}
            <a
              href="https://gaurimenon.com"
              target="_blank"
              rel="noreferrer"
              className="text-[#3D5AFE] underline underline-offset-4"
            >
              gaurimenon.com
            </a>
            .
          </p>
        </section>
      </main>

      <AppFooter />
    </div>
  );
}
