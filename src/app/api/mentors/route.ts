import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const track = searchParams.get("track")?.trim() || "";
  const major = searchParams.get("major")?.trim() || "";
  const q = searchParams.get("q")?.trim().toLowerCase() || "";

  const mentors = await prisma.mentorProfile.findMany({
    where: {
      aiVerified: true,
      isAvailable: true,
      ...(track && track !== "All" ? { roleTrack: track } : {}),
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          major: true,
          gradYear: true,
        },
      },
    },
    orderBy: [{ confidenceScore: "desc" }, { createdAt: "desc" }],
  });

  const filtered = mentors.filter((m) => {
    const matchesMajor =
      !major ||
      major === "All" ||
      m.user.major.toLowerCase().includes(major.toLowerCase());
    const matchesQuery =
      !q ||
      m.user.name.toLowerCase().includes(q) ||
      m.user.major.toLowerCase().includes(q) ||
      m.verifiedRole.toLowerCase().includes(q) ||
      m.headline.toLowerCase().includes(q) ||
      m.experienceSummary.toLowerCase().includes(q);
    return matchesMajor && matchesQuery;
  });

  return NextResponse.json({
    mentors: filtered.map((m) => ({
      id: m.id,
      userId: m.userId,
      name: m.user.name,
      major: m.user.major,
      gradYear: m.user.gradYear,
      industry: m.industry,
      roleTrack: m.roleTrack,
      verifiedRole: m.verifiedRole,
      company: m.company,
      headline: m.headline,
      experienceSummary: m.experienceSummary,
      linkedinUrl: m.linkedinUrl,
      portfolioUrl: m.portfolioUrl,
      aiVerified: m.aiVerified,
      confidenceScore: m.confidenceScore,
      verificationSummary: m.verificationSummary,
    })),
  });
}
