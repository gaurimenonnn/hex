import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, rateLimitResponse } from "@/lib/security";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const posts = await prisma.mockInterviewPost.findMany({
    where: { isOpen: true },
    include: {
      author: {
        select: { id: true, name: true, email: true, major: true, gradYear: true },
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
  });

  return NextResponse.json({
    posts: posts.map((p) => ({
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
      key: `mocks:create:${user.id}`,
      limit: 10,
      windowMs: 60 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        "You have reached the hourly limit for creating mock interview posts.",
        rl.retryAfterSeconds
      );
    }

    const openCount = await prisma.mockInterviewPost.count({
      where: { authorId: user.id, isOpen: true },
    });
    if (openCount >= 5) {
      return NextResponse.json(
        {
          error:
            "You can have up to 5 active mock interview posts at once. Delete an old one to post another.",
        },
        { status: 400 }
      );
    }

    const body = await request.json();
    const company = String(body.company || "").trim().slice(0, 80);
    const role = String(body.role || "").trim().slice(0, 120);
    const industry = String(body.industry || "Tech & Software").trim().slice(0, 80);
    const interviewType = String(body.interviewType || "Behavioral").trim().slice(0, 60);
    const notes = String(body.notes || "").trim();
    const availabilitySlots = Array.isArray(body.availabilitySlots)
      ? body.availabilitySlots
          .map((s: unknown) => String(s).trim().slice(0, 30))
          .filter(Boolean)
          .slice(0, 42)
      : [];

    if (!company || !role) {
      return NextResponse.json(
        { error: "Company and target role are required." },
        { status: 400 }
      );
    }

    if (availabilitySlots.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one available time slot on the grid." },
        { status: 400 }
      );
    }

    const created = await prisma.mockInterviewPost.create({
      data: {
        authorId: user.id,
        company,
        role,
        industry,
        interviewType,
        notes: notes.slice(0, 500),
        availabilitySlots: JSON.stringify(availabilitySlots),
        isOpen: true,
      },
      include: {
        author: {
          select: { id: true, name: true, email: true, major: true, gradYear: true },
        },
      },
    });

    return NextResponse.json(
      {
        post: {
          id: created.id,
          authorId: created.authorId,
          authorName: created.author.name,
          authorEmail: created.author.email,
          authorMajor: created.author.major,
          authorGradYear: created.author.gradYear,
          company: created.company,
          role: created.role,
          industry: created.industry,
          interviewType: created.interviewType,
          notes: created.notes,
          availabilitySlots,
          createdAt: created.createdAt.toISOString(),
          bookings: [],
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create mock interview post error:", error);
    return NextResponse.json(
      { error: "Could not publish mock interview request." },
      { status: 500 }
    );
  }
}
