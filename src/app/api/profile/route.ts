import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const name = String(body.name || user.name).trim();
    const major = String(body.major || user.major).trim();
    const gradYear = Number(body.gradYear || user.gradYear || 2027);
    const goal = String(body.goal || user.goal || "exploring");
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
        { error: "Select at least one industry." },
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
        gradYear: Number.isInteger(gradYear) ? gradYear : user.gradYear,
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
    console.error("Update profile error:", error);
    return NextResponse.json(
      { error: "Could not save profile changes." },
      { status: 500 }
    );
  }
}
