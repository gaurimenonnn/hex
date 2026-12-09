import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit, rateLimitResponse } from "@/lib/security";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sent = await prisma.matchRequest.findMany({
    where: { requesterId: user.id },
    include: {
      mentorProfile: {
        include: {
          user: {
            select: { name: true, email: true, major: true, gradYear: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const incoming = user.mentorProfile
    ? await prisma.matchRequest.findMany({
        where: { mentorProfileId: user.mentorProfile.id },
        include: {
          requester: {
            select: { name: true, email: true, major: true, gradYear: true },
          },
        },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return NextResponse.json({
    sent: sent.map((item) => ({
      id: item.id,
      mentorProfileId: item.mentorProfileId,
      mentorName: item.mentorProfile.user.name,
      mentorEmail: item.status === "Accepted" ? item.mentorProfile.user.email : null,
      mentorRole: item.mentorProfile.verifiedRole,
      mentorTrack: item.mentorProfile.roleTrack,
      mentorMajor: item.mentorProfile.user.major,
      promptTopic: item.promptTopic,
      customNote: item.customNote,
      status: item.status,
      createdAt: item.createdAt,
    })),
    incoming: incoming.map((item) => ({
      id: item.id,
      requesterName: item.requester.name,
      requesterEmail: item.requester.email,
      requesterMajor: item.requester.major,
      requesterGradYear: item.requester.gradYear,
      promptTopic: item.promptTopic,
      customNote: item.customNote,
      status: item.status,
      createdAt: item.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = checkRateLimit({
      key: `matches:create:${user.id}`,
      limit: 15,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        "Too many intro requests sent recently. Please try again later.",
        rl.retryAfterSeconds
      );
    }

    const body = await request.json();
    const mentorProfileId = String(body.mentorProfileId || "").trim();
    const promptTopic = String(body.promptTopic || "").trim();
    const customNote = String(body.customNote || "").trim();

    if (!mentorProfileId || !promptTopic) {
      return NextResponse.json(
        { error: "Please select a mentor and a conversation prompt." },
        { status: 400 }
      );
    }

    const mentor = await prisma.mentorProfile.findUnique({
      where: { id: mentorProfileId },
      include: { user: true },
    });

    if (!mentor || !mentor.aiVerified) {
      return NextResponse.json(
        { error: "Mentor profile not found." },
        { status: 404 }
      );
    }

    if (mentor.userId === user.id) {
      return NextResponse.json(
        { error: "You cannot request an intro with your own mentor profile." },
        { status: 400 }
      );
    }

    const existing = await prisma.matchRequest.findFirst({
      where: {
        requesterId: user.id,
        mentorProfileId,
        status: { in: ["Pending", "Accepted"] },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "You already have an active intro request with this mentor." },
        { status: 409 }
      );
    }

    const created = await prisma.matchRequest.create({
      data: {
        requesterId: user.id,
        mentorProfileId,
        promptTopic,
        customNote: customNote.slice(0, 600),
        status: "Pending",
      },
    });

    return NextResponse.json(
      {
        match: {
          id: created.id,
          mentorProfileId: created.mentorProfileId,
          mentorName: mentor.user.name,
          mentorRole: mentor.verifiedRole,
          mentorTrack: mentor.roleTrack,
          mentorMajor: mentor.user.major,
          promptTopic: created.promptTopic,
          customNote: created.customNote,
          status: created.status,
          createdAt: created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create match request error:", error);
    return NextResponse.json(
      { error: "Could not send intro request. Please try again." },
      { status: 500 }
    );
  }
}
