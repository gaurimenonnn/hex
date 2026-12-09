import { NextResponse } from "next/server";
import { getCurrentUser, isGoogleOAuthConfigured } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { user: null, googleOAuthEnabled: isGoogleOAuthConfigured() },
      { status: 200 }
    );
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      major: user.major,
      gradYear: user.gradYear,
      goal: user.goal,
      industries: JSON.parse(user.industries || "[]") as string[],
      onboarded: user.onboarded,
      mentorProfile: user.mentorProfile,
    },
    googleOAuthEnabled: isGoogleOAuthConfigured(),
  });
}
