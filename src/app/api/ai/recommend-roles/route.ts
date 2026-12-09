import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  GeminiApiError,
  buildRoleCacheKey,
  generateRoleRecommendations,
  getCachedRoleRecommendations,
  setCachedRoleRecommendations,
} from "@/lib/gemini";
import {
  checkRateLimit,
  consumeGlobalAiQuota,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const major = String(body.major || user.major || "").trim().slice(0, 100);
    const skills = Array.isArray(body.skills)
      ? body.skills
          .map((s: unknown) => String(s).trim().slice(0, 40))
          .filter(Boolean)
          .slice(0, 15)
      : [];
    const industries = Array.isArray(body.industries)
      ? body.industries
          .map((i: unknown) => String(i).trim().slice(0, 60))
          .filter(Boolean)
          .slice(0, 9)
      : (JSON.parse(user.industries || "[]") as string[]);
    const note = String(body.note || "").trim().slice(0, 300);

    if (!major) {
      return NextResponse.json(
        { error: "Please select your major." },
        { status: 400 }
      );
    }

    if (skills.length === 0 && !note) {
      return NextResponse.json(
        { error: "Select at least one skill chip or add a short note." },
        { status: 400 }
      );
    }

    // Serve identical queries from 24h cache for $0 before consuming quota
    const cacheKey = buildRoleCacheKey({ major, industries, skills, note });
    const cached = getCachedRoleRecommendations(cacheKey);
    if (cached) {
      return NextResponse.json({ roles: cached, cached: true });
    }

    // Per-user hourly cap (5/hr), daily cap (12/day), and per-IP hourly cap (15/hr)
    const hourly = checkRateLimit({
      key: `ai:roles:hr:${user.id}`,
      limit: 5,
      windowMs: 60 * 60 * 1000,
    });
    if (!hourly.allowed) {
      return rateLimitResponse(
        "You have reached the hourly AI matching limit (5/hour). Please try again shortly.",
        hourly.retryAfterSeconds
      );
    }

    const daily = checkRateLimit({
      key: `ai:roles:day:${user.id}`,
      limit: 12,
      windowMs: 24 * 60 * 60 * 1000,
    });
    if (!daily.allowed) {
      return rateLimitResponse(
        "Daily AI matching limit reached (12/day). You can still browse all roles in Explore All.",
        daily.retryAfterSeconds
      );
    }

    const ip = getClientIp(request);
    const ipLimit = checkRateLimit({
      key: `ai:roles:ip:${ip}`,
      limit: 15,
      windowMs: 60 * 60 * 1000,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(
        "Too many AI requests from this network. Please wait a bit before trying again.",
        ipLimit.retryAfterSeconds
      );
    }

    const globalCap = await consumeGlobalAiQuota("standard");
    if (!globalCap.allowed) {
      return NextResponse.json(
        {
          error:
            globalCap.reason ||
            "Daily AI capacity reached for today. Please browse Explore All or try again tomorrow.",
        },
        { status: 503 }
      );
    }

    const roles = await generateRoleRecommendations({
      major,
      industries,
      skills,
      note,
    });
    setCachedRoleRecommendations(cacheKey, roles);

    return NextResponse.json({ roles });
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
        : "Unable to generate AI role recommendations right now.";
    const status = message.includes("GEMINI_API_KEY") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
