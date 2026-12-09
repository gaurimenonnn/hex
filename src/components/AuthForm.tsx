"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { HexLogo } from "./HexLogo";
import { BrandMark } from "./CompanyLogo";
import { YellowJacketLoader } from "./YellowJacketLoader";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthForm({
  googleOAuthEnabled,
  initialError,
}: {
  googleOAuthEnabled: boolean;
  initialError?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError || "");
  const [loading, setLoading] = useState(false);

  const emailTrimmed = email.trim();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!EMAIL_REGEX.test(emailTrimmed)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailTrimmed,
          password,
          ...(mode === "signup" ? { name } : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed. Please try again.");
        setLoading(false);
        return;
      }

      router.push("/app");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-[#0A0A0A] flex flex-col">
      <header className="mx-auto w-full max-w-6xl px-6 h-16 flex items-center justify-between border-b border-[#EAEAEA]">
        <Link href="/" aria-label="Back to Hex home">
          <HexLogo />
        </Link>
      </header>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-fade-up">
          {loading ? (
            <YellowJacketLoader
              compact
              label={
                mode === "signup"
                  ? "Creating your account..."
                  : "Signing you in..."
              }
            />
          ) : (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-[#0A0A0A]">
                  {mode === "signup" ? "Create account" : "Sign in"}
                </h1>
                <p className="text-sm text-[#666666] mt-1.5">
                  Use your personal Google account or email to continue.
                </p>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl bg-[#FCE8E6] border border-[#F6AEA9] px-3.5 py-2.5 text-sm text-[#A50E0E]">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {googleOAuthEnabled ? (
                <a
                  href="/api/auth/google"
                  className="hex-pill w-full rounded-full bg-[#FBAC07] hover:bg-[#E59B00] text-[#0A0A0A] text-sm font-semibold py-3 px-5 flex items-center justify-center gap-2.5"
                >
                  <span className="h-5 w-5 rounded-full bg-white flex items-center justify-center">
                    <BrandMark name="google" className="h-3.5 w-3.5" />
                  </span>
                  Continue with Google
                </a>
              ) : (
                <div className="rounded-xl border border-[#EAEAEA] px-4 py-3 text-center">
                  <div className="inline-flex items-center gap-2 text-sm font-medium text-[#0A0A0A]">
                    <BrandMark name="google" className="h-4 w-4" />
                    Continue with Google
                  </div>
                  <p className="text-xs text-[#666666] mt-1">
                    Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env to enable
                  </p>
                </div>
              )}

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-[#EAEAEA]" />
                <span className="text-xs text-[#71717A]">or</span>
                <div className="h-px flex-1 bg-[#EAEAEA]" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "signup" && (
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-xs font-medium uppercase tracking-wider text-[#666666] mb-1.5"
                    >
                      Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full rounded-xl border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0A0A0A] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-medium uppercase tracking-wider text-[#666666] mb-1.5"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex.rivera@gmail.com"
                    className="w-full rounded-xl border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0A0A0A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-xs font-medium uppercase tracking-wider text-[#666666] mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full rounded-xl border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0A0A0A] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="hex-pill w-full rounded-full bg-[#0A0A0A] hover:bg-[#27272A] text-white text-sm font-medium py-3 px-5 cursor-pointer"
                >
                  {mode === "signup"
                    ? "Create account with email"
                    : "Sign in with email"}
                </button>
              </form>

              <p className="text-center text-sm text-[#666666]">
                {mode === "signup"
                  ? "Already have an account?"
                  : "New to Hex?"}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === "signup" ? "login" : "signup");
                    setError("");
                  }}
                  className="font-medium text-[#0A0A0A] underline underline-offset-4 cursor-pointer"
                >
                  {mode === "signup" ? "Sign in" : "Create one"}
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
