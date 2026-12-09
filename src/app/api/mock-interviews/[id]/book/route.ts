import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, rateLimitResponse } from "@/lib/security";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = checkRateLimit({
      key: `mocks:book:${user.id}`,
      limit: 20,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        "Too many bookings in a short window. Please wait a few minutes.",
        rl.retryAfterSeconds
      );
    }

    const { id } = await context.params;
    const body = await request.json();
    const selectedSlot = String(body.selectedSlot || "").trim();
    const note = String(body.note || "").trim();

    if (!selectedSlot) {
      return NextResponse.json(
        { error: "Please pick one of the poster's available time slots." },
        { status: 400 }
      );
    }

    const post = await prisma.mockInterviewPost.findUnique({
      where: { id },
      include: { bookings: true },
    });

    if (!post || !post.isOpen) {
      return NextResponse.json(
        { error: "Mock interview request is no longer open." },
        { status: 404 }
      );
    }

    if (post.authorId === user.id) {
      return NextResponse.json(
        { error: "You cannot accept your own mock interview request." },
        { status: 400 }
      );
    }

    const slots = JSON.parse(post.availabilitySlots) as string[];
    if (!slots.includes(selectedSlot)) {
      return NextResponse.json(
        { error: "Selected time slot is not in the poster's availability." },
        { status: 400 }
      );
    }

    const duplicate = post.bookings.some(
      (b) => b.partnerId === user.id && b.selectedSlot === selectedSlot
    );
    if (duplicate) {
      return NextResponse.json(
        { error: "You already booked this exact time slot." },
        { status: 409 }
      );
    }

    // Post remains open even after someone accepts; only poster can delete it
    const booking = await prisma.mockInterviewBooking.create({
      data: {
        postId: post.id,
        partnerId: user.id,
        selectedSlot,
        note: note.slice(0, 400),
        status: "Scheduled",
      },
      include: {
        partner: {
          select: { id: true, name: true, email: true, major: true },
        },
      },
    });

    return NextResponse.json(
      {
        booking: {
          id: booking.id,
          partnerId: booking.partnerId,
          partnerName: booking.partner.name,
          partnerEmail: booking.partner.email,
          partnerMajor: booking.partner.major,
          selectedSlot: booking.selectedSlot,
          note: booking.note,
          status: booking.status,
          createdAt: booking.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Book mock interview error:", error);
    return NextResponse.json(
      { error: "Could not schedule mock interview." },
      { status: 500 }
    );
  }
}
