import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WorkspaceApp } from "@/components/WorkspaceApp";

export const dynamic = "force-dynamic";

export default async function AppPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth");
  }

  const [mentors, resources, sentMatches, incomingMatches, mockPosts] =
    await Promise.all([
      prisma.mentorProfile.findMany({
        where: { aiVerified: true, isAvailable: true },
        include: {
          user: {
            select: { id: true, name: true, major: true, gradYear: true },
          },
        },
        orderBy: [{ confidenceScore: "desc" }, { createdAt: "desc" }],
      }),
      prisma.careerResource.findMany({
        orderBy: { sortOrder: "asc" },
      }),
      prisma.matchRequest.findMany({
        where: { requesterId: user.id },
        include: {
          mentorProfile: {
            include: {
              user: { select: { name: true, email: true, major: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      user.mentorProfile
        ? prisma.matchRequest.findMany({
            where: { mentorProfileId: user.mentorProfile.id },
            include: {
              requester: {
                select: { name: true, email: true, major: true, gradYear: true },
              },
            },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
      prisma.mockInterviewPost.findMany({
        where: { isOpen: true },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
              major: true,
              gradYear: true,
            },
          },
          bookings: {
            include: {
              partner: {
                select: { id: true, name: true, email: true, major: true },
              },
            },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  let parsedIndustries: string[] = [];
  try {
    parsedIndustries = JSON.parse(user.industries || "[]") as string[];
  } catch {
    parsedIndustries = [];
  }

  return (
    <WorkspaceApp
      initialUser={{
        id: user.id,
        email: user.email,
        name: user.name,
        major: user.major,
        gradYear: user.gradYear,
        goal: user.goal,
        industries: parsedIndustries,
        onboarded: user.onboarded,
        mentorProfile: user.mentorProfile
          ? {
              id: user.mentorProfile.id,
              industry: user.mentorProfile.industry,
              roleTrack: user.mentorProfile.roleTrack,
              verifiedRole: user.mentorProfile.verifiedRole,
              company: user.mentorProfile.company,
              headline: user.mentorProfile.headline,
              experienceSummary: user.mentorProfile.experienceSummary,
              linkedinUrl: user.mentorProfile.linkedinUrl,
              portfolioUrl: user.mentorProfile.portfolioUrl,
              aiVerified: user.mentorProfile.aiVerified,
              confidenceScore: user.mentorProfile.confidenceScore,
              verificationSummary: user.mentorProfile.verificationSummary,
            }
          : null,
      }}
      initialMentors={mentors.map((m) => ({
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
      }))}
      initialResources={resources.map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        category: r.category,
        roleTrack: r.roleTrack,
        description: r.description,
        tags: JSON.parse(r.tags) as string[],
        content: r.content,
        externalUrl: r.externalUrl,
        fileName: r.fileName,
      }))}
      initialSentMatches={sentMatches.map((item) => ({
        id: item.id,
        mentorProfileId: item.mentorProfileId,
        mentorName: item.mentorProfile.user.name,
        mentorEmail:
          item.status === "Accepted" ? item.mentorProfile.user.email : null,
        mentorRole: item.mentorProfile.verifiedRole,
        mentorTrack: item.mentorProfile.roleTrack,
        mentorMajor: item.mentorProfile.user.major,
        promptTopic: item.promptTopic,
        customNote: item.customNote,
        status: item.status,
        createdAt: item.createdAt.toISOString(),
      }))}
      initialIncomingMatches={incomingMatches.map((item) => ({
        id: item.id,
        requesterName: item.requester.name,
        requesterEmail: item.requester.email,
        requesterMajor: item.requester.major,
        requesterGradYear: item.requester.gradYear,
        promptTopic: item.promptTopic,
        customNote: item.customNote,
        status: item.status,
        createdAt: item.createdAt.toISOString(),
      }))}
      initialMockPosts={mockPosts.map((p) => ({
        id: p.id,
        authorId: p.authorId,
        authorName: p.author.name,
        authorEmail: p.author.email,
        authorMajor: p.author.major,
        authorGradYear: p.author.gradYear,
        company: p.company,
        role: p.role,
        industry: p.industry,
        interviewType: p.interviewType,
        notes: p.notes,
        availabilitySlots: JSON.parse(p.availabilitySlots) as string[],
        createdAt: p.createdAt.toISOString(),
        bookings: p.bookings.map((b) => ({
          id: b.id,
          partnerId: b.partnerId,
          partnerName: b.partner.name,
          partnerEmail: b.partner.email,
          partnerMajor: b.partner.major,
          selectedSlot: b.selectedSlot,
          note: b.note,
          status: b.status,
          createdAt: b.createdAt.toISOString(),
        })),
      }))}
    />
  );
}
