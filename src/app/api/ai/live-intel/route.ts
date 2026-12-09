import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  GeminiApiError,
  fetchLiveRoleIntel,
  type LiveRoleIntel,
} from "@/lib/gemini";
import {
  checkRateLimit,
  consumeGlobalAiQuota,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security";

const INTEL_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const role = String(body.role || "").trim().slice(0, 120);
    const company = String(body.company || "").trim().slice(0, 80);
    const industry = String(body.industry || "").trim().slice(0, 80);

    if (!role) {
      return NextResponse.json(
        { error: "Role title is required for live search intel." },
        { status: 400 }
      );
    }

    // Serve repeated role/company lookups from 7-day SQLite cache for $0
    const cacheKey = `${company.toLowerCase()}|${role.toLowerCase()}|${industry.toLowerCase()}`;
    const existingCache = await prisma.liveIntelCache.findUnique({
      where: { cacheKey },
    });
    if (existingCache && existingCache.expiresAt > new Date()) {
      try {
        const intel = JSON.parse(existingCache.payload) as LiveRoleIntel;
        return NextResponse.json({ intel, cached: true });
      } catch {
        // Ignore corrupt cache row and refresh below
      }
    }

    // Per-user hourly (5/hr), daily (10/day), and per-IP hourly (15/hr) limits on live search calls
    const hourly = checkRateLimit({
      key: `ai:intel:hr:${user.id}`,
      limit: 5,
      windowMs: 60 * 60 * 1000,
    });
    if (!hourly.allowed) {
      return rateLimitResponse(
        "Hourly live search intel limit reached (5/hour). Please try again shortly.",
        hourly.retryAfterSeconds
      );
    }

    const daily = checkRateLimit({
      key: `ai:intel:day:${user.id}`,
      limit: 10,
      windowMs: 24 * 60 * 60 * 1000,
    });
    if (!daily.allowed) {
      return rateLimitResponse(
        "Daily live search intel limit reached (10/day). Cached role lookups remain available.",
        daily.retryAfterSeconds
      );
    }

    const ip = getClientIp(request);
    const ipLimit = checkRateLimit({
      key: `ai:intel:ip:${ip}`,
      limit: 15,
      windowMs: 60 * 60 * 1000,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(
        "Too many live search requests from this network. Please wait a bit before trying again.",
        ipLimit.retryAfterSeconds
      );
    }

    const globalCap = await consumeGlobalAiQuota("search");
    if (!globalCap.allowed) {
      return NextResponse.json(
        {
          error:
            globalCap.reason ||
            "Daily live search capacity reached. Please try again tomorrow.",
        },
        { status: 503 }
      );
    }

    const intel = await fetchLiveRoleIntel({
      role,
      company: company || undefined,
      industry: industry || undefined,
    });

    await prisma.liveIntelCache.upsert({
      where: { cacheKey },
      update: {
        payload: JSON.stringify(intel),
        expiresAt: new Date(Date.now() + INTEL_CACHE_TTL_MS),
      },
      create: {
        cacheKey,
        payload: JSON.stringify(intel),
        expiresAt: new Date(Date.now() + INTEL_CACHE_TTL_MS),
      },
    });

    return NextResponse.json({ intel });
  } catch (error) {
    if (error instanceof GeminiApiError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    const message =
      error instanceof Error
        ? error.message
        : "Unable to load live Google Search intel right now.";
    const status = message.includes("GEMINI_API_KEY") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
