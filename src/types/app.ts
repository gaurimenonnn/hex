export interface UserMentorProfile {
  id: string;
  industry: string;
  roleTrack: string;
  verifiedRole: string;
  company: string;
  headline: string;
  experienceSummary: string;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  aiVerified: boolean;
  confidenceScore: number;
  verificationSummary: string;
}

export interface AppUser {
  id: string;
  email: string;
  name: string;
  major: string;
  gradYear: number | null;
  goal: string;
  industries: string[];
  onboarded: boolean;
  mentorProfile: UserMentorProfile | null;
}

export interface DirectoryMentor {
  id: string;
  userId: string;
  name: string;
  major: string;
  gradYear: number | null;
  industry: string;
  roleTrack: string;
  verifiedRole: string;
  company: string;
  headline: string;
  experienceSummary: string;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  aiVerified: boolean;
  confidenceScore: number;
  verificationSummary: string;
}

export interface SentMatchItem {
  id: string;
  mentorProfileId: string;
  mentorName: string;
  mentorEmail: string | null;
  mentorRole: string;
  mentorTrack: string;
  mentorMajor: string;
  promptTopic: string;
  customNote: string;
  status: string;
  createdAt: string;
}

export interface IncomingMatchItem {
  id: string;
  requesterName: string;
  requesterEmail: string;
  requesterMajor: string;
  requesterGradYear: number | null;
  promptTopic: string;
  customNote: string;
  status: string;
  createdAt: string;
}

export interface CareerResourceItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  roleTrack: string;
  description: string;
  tags: string[];
  content: string;
  externalUrl: string | null;
  fileName: string | null;
}

export interface MockInterviewBookingItem {
  id: string;
  partnerId: string;
  partnerName: string;
  partnerEmail: string;
  partnerMajor: string;
  selectedSlot: string;
  note: string;
  status: string;
  createdAt: string;
}

export interface MockInterviewPostItem {
  id: string;
  authorId: string;
  authorName: string;
  authorEmail: string;
  authorMajor: string;
  authorGradYear: number | null;
  company: string;
  role: string;
  industry: string;
  interviewType: string;
  notes: string;
  availabilitySlots: string[];
  createdAt: string;
  bookings: MockInterviewBookingItem[];
}
