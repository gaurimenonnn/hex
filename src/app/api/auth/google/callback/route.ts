import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  isGoogleOAuthConfigured,
  isValidEmail,
  normalizeEmail,
  OAUTH_STATE_COOKIE,
  setSessionCookie,
} from "@/lib/auth";

function safeStateMatch(expected: string, actual: string): boolean {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(actual, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state") || "";

  const cookieStore = await cookies();
  const expectedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value || "";
  cookieStore.delete(OAUTH_STATE_COOKIE);

  if (!isGoogleOAuthConfigured() || !code) {
    return NextResponse.redirect(`${appUrl}/auth?error=oauth_unavailable`);
  }

  if (!expectedState || !safeStateMatch(expectedState, returnedState)) {
    return NextResponse.redirect(`${appUrl}/auth?error=oauth_failed`);
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${appUrl}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${appUrl}/auth?error=oauth_failed`);
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(`${appUrl}/auth?error=oauth_failed`);
    }

    const userRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );

    if (!userRes.ok) {
      return NextResponse.redirect(`${appUrl}/auth?error=oauth_failed`);
    }

    const profile = (await userRes.json()) as {
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    const email = normalizeEmail(profile.email || "");
    if (!isValidEmail(email) || profile.email_verified !== true) {
      return NextResponse.redirect(`${appUrl}/auth?error=oauth_failed`);
    }

    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        name: profile.name?.trim() || email.split("@")[0],
        onboarded: false,
      },
    });

    await setSessionCookie(user.id, user.email);
    return NextResponse.redirect(`${appUrl}/app`);
  } catch (error) {
    console.error("Google OAuth callback error:", error);
    return NextResponse.redirect(`${appUrl}/auth?error=oauth_failed`);
  }
}
