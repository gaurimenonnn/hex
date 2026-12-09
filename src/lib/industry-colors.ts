export interface IndustryTheme {
  accent: string;
  softBg: string;
  pillText: string;
}

export const INDUSTRY_COLORS: Record<string, IndustryTheme> = {
  "Tech & Software": {
    accent: "#3D5AFE",
    softBg: "rgba(61, 90, 254, 0.08)",
    pillText: "#ffffff",
  },
  "Consulting & Strategy": {
    accent: "#8338EC",
    softBg: "rgba(131, 56, 236, 0.08)",
    pillText: "#ffffff",
  },
  "Finance & Quant": {
    accent: "#06D6A0",
    softBg: "rgba(6, 214, 160, 0.11)",
    pillText: "#063b2d",
  },
  "Aerospace & Defense": {
    accent: "#118AB2",
    softBg: "rgba(17, 138, 178, 0.09)",
    pillText: "#ffffff",
  },
  "Healthcare & Biotech": {
    accent: "#EF476F",
    softBg: "rgba(239, 71, 111, 0.09)",
    pillText: "#ffffff",
  },
  "Energy & Sustainability": {
    accent: "#52B788",
    softBg: "rgba(82, 183, 136, 0.12)",
    pillText: "#063018",
  },
  "Hardware & Manufacturing": {
    accent: "#FB5607",
    softBg: "rgba(251, 86, 7, 0.09)",
    pillText: "#ffffff",
  },
  "Design, Architecture & Media": {
    accent: "#F25C54",
    softBg: "rgba(242, 92, 84, 0.09)",
    pillText: "#ffffff",
  },
  "Public Policy & Law": {
    accent: "#FBAC07",
    softBg: "rgba(251, 172, 7, 0.12)",
    pillText: "#111111",
  },
};

export const SKILL_PILL_PALETTE = [
  { bg: "#3D5AFE", fg: "#ffffff" },
  { bg: "#F25C54", fg: "#ffffff" },
  { bg: "#2EC4B6", fg: "#06302b" },
  { bg: "#8338EC", fg: "#ffffff" },
  { bg: "#FBAC07", fg: "#111111" },
  { bg: "#FB5607", fg: "#ffffff" },
  { bg: "#118AB2", fg: "#ffffff" },
  { bg: "#EF476F", fg: "#ffffff" },
  { bg: "#06D6A0", fg: "#063b2d" },
  { bg: "#5E60CE", fg: "#ffffff" },
  { bg: "#4D908E", fg: "#ffffff" },
  { bg: "#52B788", fg: "#063018" },
];

export function getIndustryTheme(industry: string): IndustryTheme {
  return (
    INDUSTRY_COLORS[industry] || {
      accent: "#FBAC07",
      softBg: "rgba(251, 172, 7, 0.1)",
      pillText: "#111111",
    }
  );
}

export function getSkillPillColor(index: number) {
  return SKILL_PILL_PALETTE[index % SKILL_PILL_PALETTE.length];
}
