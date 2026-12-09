export type GeminiCoachMode = "mock" | "resume" | "roadmap";

export function buildGeminiCoachPrompt(input: {
  mode: GeminiCoachMode;
  role: string;
  company?: string;
  major?: string;
  interviewType?: string;
}): string {
  const target = input.company
    ? `${input.role} at ${input.company}`
    : input.role;
  const majorLine = input.major ? `My major is ${input.major}.` : "";

  if (input.mode === "mock") {
    const format = input.interviewType || "behavioral and role-specific";
    return `Act as a friendly but realistic hiring manager running a 25-minute ${format} mock interview for a ${target} internship. ${majorLine}

Rules:
1. Ask me ONE question at a time and wait for my answer before moving on.
2. Start with a brief warm-up, then give me 3 realistic questions tailored to ${target}.
3. After each answer, give me a crisp score out of 5, one thing I did well, and one concrete way to tighten my answer.
4. Begin now by introducing yourself and asking Question 1.`;
  }

  if (input.mode === "resume") {
    return `Act as a campus recruiter hiring for ${target} internships. ${majorLine}

I am about to paste 3 to 5 bullet points from my resume. For each bullet:
1. Rewrite it using strong action verbs and quantified impact tailored to ${target}.
2. Flag any missing keywords or transferable skills from my major that recruiters screen for.
3. Ask me 2 quick clarifying questions if any metrics are missing.

Reply "Ready — paste your bullets!" to begin.`;
  }

  return `Create a focused 30-day internship prep plan to help me land a ${target} role. ${majorLine}

Break it into 4 weekly sprints covering:
- Week 1: Positioning my major, resume tweaks, and 1 portfolio/project proof point
- Week 2: Core technical, analytical, or case concepts tested for ${target}
- Week 3: Networking & cold outreach strategy (plus 2 short outreach angles)
- Week 4: Mock interview drills and company research checklist

Keep it concise, practical, and scannable.`;
}
