import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const name = String(body.name || "").trim();
    const major = String(body.major || "").trim();
    const gradYear = Number(body.gradYear);
    const goal = String(body.goal || "exploring");
    const industries = Array.isArray(body.industries)
      ? body.industries.map((i: unknown) => String(i).trim()).filter(Boolean)
      : [];

    if (!name || !major) {
      return NextResponse.json(
        { error: "Name and major are required." },
        { status: 400 }
      );
    }

    if (industries.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one target industry." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(gradYear) || gradYear < 2024 || gradYear > 2032) {
      return NextResponse.json(
        { error: "Please select a valid graduation year." },
        { status: 400 }
      );
    }

    const allowedGoals = new Set(["exploring", "mentor", "both"]);
    const safeGoal = allowedGoals.has(goal) ? goal : "exploring";

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name,
        major,
        gradYear,
        goal: safeGoal,
        industries: JSON.stringify(industries),
        onboarded: true,
      },
      include: { mentorProfile: true },
    });

    return NextResponse.json({
      user: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        major: updated.major,
        gradYear: updated.gradYear,
        goal: updated.goal,
        industries,
        onboarded: updated.onboarded,
        mentorProfile: updated.mentorProfile,
      },
    });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { error: "Failed to save profile details." },
      { status: 500 }
    );
  }
}
