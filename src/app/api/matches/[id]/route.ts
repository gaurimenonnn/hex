import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.mentorProfile) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const status = String(body.status || "");

    if (status !== "Accepted" && status !== "Declined") {
      return NextResponse.json(
        { error: "Status must be Accepted or Declined." },
        { status: 400 }
      );
    }

    const match = await prisma.matchRequest.findUnique({ where: { id } });
    if (!match || match.mentorProfileId !== user.mentorProfile.id) {
      return NextResponse.json(
        { error: "Match request not found." },
        { status: 404 }
      );
    }

    const updated = await prisma.matchRequest.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({ match: updated });
  } catch (error) {
    console.error("Update match status error:", error);
    return NextResponse.json(
      { error: "Could not update match request." },
      { status: 500 }
    );
  }
}
