import { GoogleGenAI, Type } from "@google/genai";
import { TECH_ROLE_CATALOG } from "./gt-catalog";

export interface RecommendedRole {
  title: string;
  industry: string;
  track: string;
  mentorFilterTrack: string;
  matchScore: number;
  summary: string;
  whyMajorFits: string[];
  keySkills: string[];
  bestFitMajors: string[];
}

export interface MentorVerificationVerdict {
  approved: boolean;
  verified_role: string;
  confidence_score: number;
  verification_summary: string;
  feedback: string;
}

export interface LiveRoleIntel {
  headline: string;
  hiringWindow: string;
  interviewRounds: string[];
  keyTopics: string[];
  insiderTip: string;
  sources: { title: string; url: string }[];
}

export class GeminiApiError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "GeminiApiError";
    this.status = status;
  }
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiApiError(
      "GEMINI_API_KEY is not configured. Add your Gemini API key to .env to enable live AI features.",
      503
    );
  }
  return new GoogleGenAI({ apiKey });
}

const DEFAULT_GEMINI_MODEL =
  process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

const MODEL_FALLBACK_CHAIN = Array.from(
  new Set([
    DEFAULT_GEMINI_MODEL,
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash-lite",
    "gemini-2.0-flash",
  ])
);

function getErrorText(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

function isQuotaError(error: unknown): boolean {
  const text = getErrorText(error);
  return (
    text.includes("429") ||
    text.includes("RESOURCE_EXHAUSTED") ||
    text.toLowerCase().includes("quota") ||
    text.toLowerCase().includes("rate limit")
  );
}

function isModelUnavailableError(error: unknown): boolean {
  const text = getErrorText(error);
  return (
    text.includes("404") ||
    text.includes("NOT_FOUND") ||
    text.toLowerCase().includes("no longer available") ||
    text.toLowerCase().includes("not found for api version")
  );
}

async function runWithModelFallback<T>(
  operation: (model: string) => Promise<T>
): Promise<T> {
  let sawQuota = false;
  let lastError: unknown = null;

  for (const model of MODEL_FALLBACK_CHAIN) {
    try {
      return await operation(model);
    } catch (err) {
      lastError = err;
      if (isQuotaError(err)) {
        sawQuota = true;
        continue;
      }
      if (isModelUnavailableError(err)) {
        continue;
      }
      throw new GeminiApiError(
        "The AI service ran into an unexpected error. Please try again in a moment.",
        500
      );
    }
  }

  if (sawQuota) {
    throw new GeminiApiError(
      "Gemini API quota exceeded for the current API key. Wait a minute or check your plan and billing details at https://ai.dev/rate-limit.",
      429
    );
  }

  const raw = getErrorText(lastError);
  throw new GeminiApiError(
    raw.includes("GEMINI_API_KEY")
      ? raw
      : "No configured Gemini model was available for this API key. Set GEMINI_MODEL in .env and try again.",
    503
  );
}

const roleCache = new Map<
  string,
  { roles: RecommendedRole[]; expiresAt: number }
>();

export function buildRoleCacheKey(input: {
  major: string;
  industries: string[];
  skills: string[];
  note?: string;
}): string {
  return [
    input.major.trim().toLowerCase(),
    [...input.industries].map((i) => i.trim().toLowerCase()).sort().join(","),
    [...input.skills].map((s) => s.trim().toLowerCase()).sort().join(","),
    (input.note || "").trim().toLowerCase(),
  ].join("|");
}

export function getCachedRoleRecommendations(
  key: string
): RecommendedRole[] | null {
  const entry = roleCache.get(key);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    roleCache.delete(key);
    return null;
  }
  return entry.roles;
}

export function setCachedRoleRecommendations(
  key: string,
  roles: RecommendedRole[]
): void {
  if (roleCache.size > 300) {
    const firstKey = roleCache.keys().next().value;
    if (firstKey) roleCache.delete(firstKey);
  }
  roleCache.set(key, {
    roles,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000,
  });
}

export async function generateRoleRecommendations(input: {
  major: string;
  industries: string[];
  skills: string[];
  note?: string;
}): Promise<RecommendedRole[]> {
  const ai = getGeminiClient();

  const relevantCatalog =
    input.industries.length > 0
      ? TECH_ROLE_CATALOG.filter((r) => input.industries.includes(r.industry))
      : TECH_ROLE_CATALOG;

  const catalogToUse =
    relevantCatalog.length >= 4 ? relevantCatalog : TECH_ROLE_CATALOG;

  const catalogSummary = catalogToUse
    .map(
      (r) =>
        `- ${r.title} (industry: "${r.industry}", track: "${r.track}", mentorFilterTrack: "${r.mentorFilterTrack}") | Best-fit majors: ${r.bestFitMajors.join(", ")}`
    )
    .join("\n");

  const prompt = `You are a university career advisor helping a student discover the best-fit internship and new-grad roles across their target industries.

Student Profile:
- Major: ${input.major}
- Target Industries: ${input.industries.join(", ") || "Open to all industries"}
- Selected & Custom Skills: ${input.skills.join(", ") || "General exploration"}
- Optional Student Note: ${input.note?.trim() || "None provided"}

Reference Role Catalog:
${catalogSummary}

Instructions:
1. Prioritize roles inside the student's Target Industries (and you may suggest realistic roles beyond the reference list if their custom skills strongly fit another role in those industries).
2. Return 4 tailored roles (ranked highest matchScore first, realistic scores between 74 and 97).
3. Avoid emdashes. Keep language natural, direct, and scannable.
4. For mentorFilterTrack, pick the closest matching peer directory track from: "SWE", "ML / AI", "PM", "UX", "Consulting", "Finance", "Aerospace", "Healthcare", "Solutions Eng", "Data", "TPM", "GTM", "DevRel".
5. Include exactly 2 concise bullet points in whyMajorFits explaining how their major and custom skills translate to the role.
6. Include 3 to 4 short keySkills tag chips and 3 to 5 bestFitMajors.`;

  const response = await runWithModelFallback((model) =>
    ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        maxOutputTokens: 950,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            roles: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  industry: { type: Type.STRING },
                  track: { type: Type.STRING },
                  mentorFilterTrack: { type: Type.STRING },
                  matchScore: { type: Type.INTEGER },
                  summary: { type: Type.STRING },
                  whyMajorFits: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  keySkills: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  bestFitMajors: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: [
                  "title",
                  "industry",
                  "track",
                  "mentorFilterTrack",
                  "matchScore",
                  "summary",
                  "whyMajorFits",
                  "keySkills",
                  "bestFitMajors",
                ],
              },
            },
          },
          required: ["roles"],
        },
      },
    })
  );

  const rawText = response.text;
  if (!rawText) {
    throw new Error("The AI model returned an empty response. Please try again.");
  }

  const parsed = JSON.parse(rawText) as { roles?: RecommendedRole[] };
  if (!parsed.roles || !Array.isArray(parsed.roles) || parsed.roles.length === 0) {
    throw new Error("Could not parse role recommendations from AI output.");
  }

  return parsed.roles.slice(0, 4);
}

export async function verifyMentorEvidence(input: {
  studentName: string;
  major: string;
  roleTrack: string;
  headline: string;
  experienceSummary: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  resumeText?: string;
}): Promise<MentorVerificationVerdict> {
  const ai = getGeminiClient();

  const prompt = `You are an automated peer-mentor vetting reviewer for Hex, a student career platform.

Evaluate whether this student has concrete, credible, role-relevant experience (internship, co-op, shipped project, research lab, or leadership) to mentor other students in their chosen role track.

Submission:
- Student Name: ${input.studentName}
- Major: ${input.major || "Student"}
- Requested Role Track: ${input.roleTrack}
- Proposed Headline: ${input.headline}
- Experience Summary: ${input.experienceSummary}
- LinkedIn URL: ${input.linkedinUrl || "Not provided"}
- Portfolio URL: ${input.portfolioUrl || "Not provided"}
- Resume / Evidence Text:
${input.resumeText ? input.resumeText.slice(0, 3500) : "Not provided"}

Vetting Rubric:
1. Authenticity & Specificity: Does the evidence describe concrete work rather than vague or spammy claims?
2. Role Relevance: Does the experience meaningfully align with "${input.roleTrack}"?
3. Student-Friendly Standard: Strong internships, co-ops, lab/club/capstone leadership, or substantial relevant projects should be approved (confidence_score >= 70).

Return strict JSON matching the schema. Avoid emdashes. Keep verification_summary and feedback concise (1 to 2 sentences).`;

  const response = await runWithModelFallback((model) =>
    ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        maxOutputTokens: 600,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            approved: { type: Type.BOOLEAN },
            verified_role: { type: Type.STRING },
            confidence_score: { type: Type.INTEGER },
            verification_summary: { type: Type.STRING },
            feedback: { type: Type.STRING },
          },
          required: [
            "approved",
            "verified_role",
            "confidence_score",
            "verification_summary",
            "feedback",
          ],
        },
      },
    })
  );

  const rawText = response.text;
  if (!rawText) {
    throw new Error("The AI evaluator returned an empty response. Please try again.");
  }

  return JSON.parse(rawText) as MentorVerificationVerdict;
}

export async function fetchLiveRoleIntel(input: {
  role: string;
  company?: string;
  industry?: string;
}): Promise<LiveRoleIntel> {
  const ai = getGeminiClient();

  const target = input.company
    ? `${input.role} internship at ${input.company}`
    : `${input.role} internship (${input.industry || "all industries"})`;

  const prompt = `Use Google Search to gather up-to-date recruiting and interview intelligence for a university student applying to: ${target}.

Return ONLY valid JSON (no markdown code fences) with this exact shape:
{
  "headline": "One concise sentence summarizing what candidates should expect right now.",
  "hiringWindow": "Typical recruiting timeline (e.g., Aug-Nov for Summer internships).",
  "interviewRounds": ["Round 1...", "Round 2...", "Round 3..."],
  "keyTopics": ["Topic 1", "Topic 2", "Topic 3", "Topic 4"],
  "insiderTip": "One specific, actionable preparation tip for candidates."
}

Avoid emdashes. Keep every string short and practical.`;

  const response = await runWithModelFallback((model) =>
    ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        maxOutputTokens: 550,
        tools: [{ googleSearch: {} }],
      },
    })
  );

  const rawText = (response.text || "").trim();
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsed: Partial<LiveRoleIntel> = {};
  try {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end !== -1) {
      parsed = JSON.parse(cleaned.slice(start, end + 1)) as Partial<LiveRoleIntel>;
    }
  } catch {
    parsed = {
      headline: cleaned.slice(0, 220) || `Live recruiting overview for ${target}.`,
    };
  }

  // Extract verified Google Search grounding citations
  const chunks =
    response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const seenUrls = new Set<string>();
  const sources: { title: string; url: string }[] = [];

  for (const chunk of chunks) {
    const uri = chunk.web?.uri;
    const title = chunk.web?.title;
    if (uri && !seenUrls.has(uri)) {
      seenUrls.add(uri);
      sources.push({
        title: title || new URL(uri).hostname.replace(/^www\./, ""),
        url: uri,
      });
    }
    if (sources.length >= 4) break;
  }

  return {
    headline:
      parsed.headline ||
      `Current hiring and interview insights for ${target}.`,
    hiringWindow: parsed.hiringWindow || "Fall (Aug-Nov) & Spring (Jan-Mar)",
    interviewRounds: Array.isArray(parsed.interviewRounds)
      ? parsed.interviewRounds.slice(0, 4)
      : ["Online Assessment or Resume Screen", "Hiring Manager / Technical Screen", "Final Loop"],
    keyTopics: Array.isArray(parsed.keyTopics)
      ? parsed.keyTopics.slice(0, 5)
      : ["Core Role Fundamentals", "Behavioral STAR Stories", "Project Deep Dive"],
    insiderTip:
      parsed.insiderTip ||
      "Prepare two quantified stories from projects or internships that map directly to the job description.",
    sources,
  };
}
