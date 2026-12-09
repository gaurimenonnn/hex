import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const resources = await prisma.careerResource.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return NextResponse.json({
    resources: resources.map((r) => ({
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
    })),
  });
}
