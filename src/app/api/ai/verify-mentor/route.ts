import { NextResponse } from "next/server";
import { extractText } from "unpdf";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GeminiApiError, verifyMentorEvidence } from "@/lib/gemini";
import {
  checkRateLimit,
  consumeGlobalAiQuota,
  getClientIp,
  rateLimitResponse,
  sanitizeHttpUrl,
} from "@/lib/security";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const hourly = checkRateLimit({
      key: `ai:verify:hr:${user.id}`,
      limit: 2,
      windowMs: 60 * 60 * 1000,
    });
    if (!hourly.allowed) {
      return rateLimitResponse(
        "Verification limit reached (2 attempts/hour). Please try again later.",
        hourly.retryAfterSeconds
      );
    }

    const daily = checkRateLimit({
      key: `ai:verify:day:${user.id}`,
      limit: 4,
      windowMs: 24 * 60 * 60 * 1000,
    });
    if (!daily.allowed) {
      return rateLimitResponse(
        "Daily verification limit reached (4 attempts/day).",
        daily.retryAfterSeconds
      );
    }

    const ip = getClientIp(request);
    const ipLimit = checkRateLimit({
      key: `ai:verify:ip:${ip}`,
      limit: 6,
      windowMs: 60 * 60 * 1000,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(
        "Too many verification attempts from this network. Please wait a bit before trying again.",
        ipLimit.retryAfterSeconds
      );
    }

    const globalCap = await consumeGlobalAiQuota("standard");
    if (!globalCap.allowed) {
      return NextResponse.json(
        {
          error:
            globalCap.reason ||
            "Daily AI capacity reached. Please try again tomorrow.",
        },
        { status: 503 }
      );
    }

    const contentType = request.headers.get("content-type") || "";
    let roleTrack = "";
    let company = "";
    let headline = "";
    let experienceSummary = "";
    let linkedinUrl = "";
    let portfolioUrl = "";
    let resumeText = "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      roleTrack = String(formData.get("roleTrack") || "").trim().slice(0, 80);
      company = String(formData.get("company") || "").trim().slice(0, 80);
      headline = String(formData.get("headline") || "").trim().slice(0, 140);
      experienceSummary = String(formData.get("experienceSummary") || "")
        .trim()
        .slice(0, 1000);
      linkedinUrl = String(formData.get("linkedinUrl") || "").trim();
      portfolioUrl = String(formData.get("portfolioUrl") || "").trim();
      resumeText = String(formData.get("resumeText") || "")
        .trim()
        .slice(0, 4500);

      const pdfFile = formData.get("resumeFile");
      if (pdfFile instanceof File && pdfFile.size > 0) {
        if (pdfFile.size > 5 * 1024 * 1024) {
          return NextResponse.json(
            { error: "Resume PDF must be 5 MB or smaller." },
            { status: 400 }
          );
        }
        try {
          const buffer = new Uint8Array(await pdfFile.arrayBuffer());
          const extracted = await extractText(buffer);
          const pdfText = Array.isArray(extracted.text)
            ? extracted.text.join("\n")
            : String(extracted.text || "");
          resumeText = [resumeText, pdfText]
            .filter(Boolean)
            .join("\n\n")
            .slice(0, 4500);
        } catch {
          if (!resumeText && !linkedinUrl && !portfolioUrl) {
            return NextResponse.json(
              {
                error:
                  "Could not read text from that PDF. Try pasting your resume bullets or adding a LinkedIn/portfolio link instead.",
              },
              { status: 400 }
            );
          }
        }
      }
    } else {
      const body = await request.json();
      roleTrack = String(body.roleTrack || "").trim().slice(0, 80);
      company = String(body.company || "").trim().slice(0, 80);
      headline = String(body.headline || "").trim().slice(0, 140);
      experienceSummary = String(body.experienceSummary || "")
        .trim()
        .slice(0, 1000);
      linkedinUrl = String(body.linkedinUrl || "").trim();
      portfolioUrl = String(body.portfolioUrl || "").trim();
      resumeText = String(body.resumeText || "").trim().slice(0, 4500);
    }

    const safeLinkedin = sanitizeHttpUrl(linkedinUrl);
    const safePortfolio = sanitizeHttpUrl(portfolioUrl);

    if (linkedinUrl && !safeLinkedin) {
      return NextResponse.json(
        { error: "LinkedIn URL must start with https:// or http://" },
        { status: 400 }
      );
    }
    if (portfolioUrl && !safePortfolio) {
      return NextResponse.json(
        { error: "Portfolio URL must start with https:// or http://" },
        { status: 400 }
      );
    }

    if (!roleTrack || !headline || !experienceSummary) {
      return NextResponse.json(
        {
          error:
            "Role track, 1-line headline, and experience summary are required.",
        },
        { status: 400 }
      );
    }

    if (!resumeText && !safeLinkedin && !safePortfolio) {
      return NextResponse.json(
        {
          error:
            "Please include resume text/PDF or a LinkedIn/portfolio link for verification.",
        },
        { status: 400 }
      );
    }

    const verdict = await verifyMentorEvidence({
      studentName: user.name,
      major: user.major,
      roleTrack,
      headline,
      experienceSummary,
      linkedinUrl: safeLinkedin || undefined,
      portfolioUrl: safePortfolio || undefined,
      resumeText,
    });

    await prisma.verificationLog.create({
      data: {
        userId: user.id,
        submittedRole: roleTrack,
        submittedSummary: experienceSummary,
        submittedUrl: safeLinkedin || safePortfolio || null,
        resumeExcerpt: resumeText ? resumeText.slice(0, 1500) : null,
        approved: verdict.approved,
        verifiedRole: verdict.verified_role,
        confidenceScore: verdict.confidence_score,
        verificationSummary: verdict.verification_summary,
        feedback: verdict.feedback,
      },
    });

    let mentorProfile = null;
    if (verdict.approved) {
      mentorProfile = await prisma.mentorProfile.upsert({
        where: { userId: user.id },
        update: {
          roleTrack,
          verifiedRole: verdict.verified_role,
          company,
          headline,
          experienceSummary,
          linkedinUrl: safeLinkedin,
          portfolioUrl: safePortfolio,
          aiVerified: true,
          confidenceScore: verdict.confidence_score,
          verificationSummary: verdict.verification_summary,
          isAvailable: true,
        },
        create: {
          userId: user.id,
          roleTrack,
          verifiedRole: verdict.verified_role,
          company,
          headline,
          experienceSummary,
          linkedinUrl: safeLinkedin,
          portfolioUrl: safePortfolio,
          aiVerified: true,
          confidenceScore: verdict.confidence_score,
          verificationSummary: verdict.verification_summary,
          isAvailable: true,
        },
      });
    }

    return NextResponse.json({
      verdict,
      mentorProfile,
    });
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
        : "Unable to verify mentor evidence right now.";
    const status = message.includes("GEMINI_API_KEY") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
