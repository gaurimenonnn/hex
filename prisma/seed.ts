import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SEED_RESOURCES = [
  {
    slug: "swe-ats-resume",
    title: "Software & Engineering ATS Resume",
    category: "resume",
    roleTrack: "Engineering",
    description:
      "Clean single-page technical resume emphasizing shipped systems, metrics, and projects.",
    tags: JSON.stringify(["ATS-Friendly", "One Page", "SWE & Engineering"]),
    fileName: "Engineering_Resume_Template.txt",
    sortOrder: 1,
    content: `FIRST LAST
Atlanta, GA | first.last@email.com | github.com/firstlast | linkedin.com/in/firstlast

EDUCATION
Georgia Institute of Technology, Atlanta, GA
B.S. in [Your Major] | Expected May 202X | GPA: X.XX/4.00
Coursework: Data Structures & Algorithms, Systems & Networks, Database Systems

EXPERIENCE
Engineering Intern | Company Name | City, ST | May 202X - Aug 202X
- Built a distributed caching layer in Go and Redis, reducing p95 latency by 38% across 120K daily requests.
- Shipped a TypeScript/React workflow used by 4,000+ operators with 95% automated test coverage.

PROJECTS
[Project Name] | TypeScript, Python, SQL, Docker
- Architected a full-stack application supporting real-time search for 500+ active users.

SKILLS
Languages: Python, TypeScript, Java, Go, C/C++, SQL | Tools: React, Docker, AWS, Git`,
  },
  {
    slug: "gt-pm-ats-resume",
    title: "Product, Consulting & Business Resume",
    category: "resume",
    roleTrack: "Business & PM",
    description:
      "Impact-first one-page format tailored for PM, consulting, finance, and strategy internships.",
    tags: JSON.stringify(["ATS-Friendly", "One Page", "PM & Consulting"]),
    fileName: "PM_Consulting_Resume_Template.txt",
    sortOrder: 2,
    content: `FIRST LAST
Atlanta, GA | first.last@email.com | linkedin.com/in/firstlast

EDUCATION
Georgia Institute of Technology, Atlanta, GA
B.S. in [Your Major] | Expected May 202X | GPA: X.XX/4.00

EXPERIENCE
Product / Strategy Intern | Company Name | City, ST | May 202X - Aug 202X
- Defined product requirements and success metrics for [initiative], increasing activation by [X]%.
- Synthesized 15 customer discovery interviews and financial benchmarks to cut onboarding drop-off by [X]%.

LEADERSHIP
Project Lead | Student Consulting / Capstone | Atlanta, GA | Aug 202X - Present
- Led a 6-student team delivering a market entry roadmap and pricing model for a regional client.

SKILLS
Analytics & Tools: SQL, Excel (DCF/Pivot), Tableau, Python, Figma, PowerPoint`,
  },
  {
    slug: "gt-ux-resume",
    title: "UX, Design & Portfolio Resume",
    category: "resume",
    roleTrack: "Design",
    description:
      "Clean hierarchy highlighting design systems, user research methods, and portfolio case studies.",
    tags: JSON.stringify(["Portfolio-Ready", "Figma", "UX & Design"]),
    fileName: "UX_Design_Resume_Template.txt",
    sortOrder: 3,
    content: `FIRST LAST
Portfolio: yourname.design | first.last@email.com | Atlanta, GA | linkedin.com/in/firstlast

EDUCATION
Georgia Institute of Technology, Atlanta, GA
B.S. in Computational Media / Industrial Design / Architecture | Expected May 202X

DESIGN & RESEARCH EXPERIENCE
UX Design Intern | Company Name | City, ST | May 202X - Aug 202X
- Redesigned [core flow] in Figma across mobile and web, improving task completion rate from [X]% to [Y]%.
- Facilitated 14 moderated usability sessions and translated findings into design system updates.

TOOLS & METHODS
Design: Figma, Prototyping, Design Systems, WCAG Accessibility, CAD
Research: Usability Testing, User Interviews, Journey Mapping`,
  },
  {
    slug: "non-swe-cover-letter-framework",
    title: "Universal Internship Cover Letter",
    category: "cover_letter",
    roleTrack: "All Industries",
    description:
      "A crisp 3-paragraph framework connecting your major and projects to any target role.",
    tags: JSON.stringify(["3 Paragraphs", "Fill-in-Blank"]),
    fileName: "Internship_Cover_Letter_Framework.txt",
    sortOrder: 4,
    content: `Dear [Hiring Team / Recruiter Name],

Paragraph 1 (The Hook):
I am a [Year] [Your Major] student applying for the [Role Title] internship at [Company]. I have followed [Company]'s recent work in [Specific Project/Initiative], and I am excited by how it solves [specific problem].

Paragraph 2 (Proof of Work):
My coursework in [Your Major] gave me strong foundations in [core skills]. Recently, as [Role] for [Project/Internship], I [concrete action] which delivered [quantified outcome].

Paragraph 3 (Close):
I would love to bring this mix of structured problem-solving and curiosity to [Company] this [Summer/Fall]. Thank you for your time.

Best regards,
[Your Name]`,
  },
  {
    slug: "peer-mentor-outreach-script",
    title: "Alumni & Peer Cold Outreach",
    category: "outreach",
    roleTrack: "All Industries",
    description:
      "Short, high-reply LinkedIn and email scripts for requesting 15-minute coffee chats.",
    tags: JSON.stringify(["LinkedIn DM", "Cold Email", "15-Min Chat"]),
    fileName: "Peer_Outreach_Scripts.txt",
    sortOrder: 5,
    content: `--- LinkedIn Note (Under 300 chars) ---
Hi [Name], I'm a [Year] [Major] student exploring [Target Role] paths. I saw your background at [Company] and would love to connect and hear how you broke into [Role]. Thanks!

--- Follow-up Email for a 15-Min Chat ---
Subject: Quick question about [Target Role] at [Company]

Hi [Name],
I am a [Year] studying [Major], preparing for [Target Role] internships for [Summer 202X]. I would appreciate 15 minutes to hear what surprised you most about the work and one thing you wish you had focused on earlier.

Thanks so much,
[Your Name]`,
  },

  // Free Undergrad Career Center Tools (from career.gatech.edu/undergrad-resources/)
  {
    slug: "gt-big-interview-resume",
    title: "Big Interview & Big Resume",
    category: "gt_link",
    roleTrack: "Free Tool",
    description:
      "AI resume scoring (Big Resume) plus video mock interview practice across industries and roles.",
    tags: JSON.stringify(["Free for Students", "AI Resume Review", "Mock Interviews"]),
    externalUrl: "https://gatech.biginterview.com/",
    sortOrder: 10,
    content:
      "Practice industry-specific mock interviews and run automated AI resume checks via Big Interview & Big Resume.",
  },
  {
    slug: "gt-historical-coop-internship-dashboard",
    title: "Historical Co-Op & Internship Employers Dashboard",
    category: "gt_link",
    roleTrack: "Data Dashboard",
    description:
      "Interactive Tableau dashboard of real past co-op & internship employers by major. Especially helpful for international students.",
    tags: JSON.stringify(["International-Friendly", "Historical Data", "Tableau"]),
    externalUrl:
      "https://tableau.gatech.edu/#/site/GT/views/GTCo-OpInternshipEmployers/HomePage",
    sortOrder: 11,
    content:
      "Explore historical co-op and internship hiring companies filtered by major and work authorization.",
  },
  {
    slug: "gt-interstride",
    title: "Interstride",
    category: "gt_link",
    roleTrack: "Global & Visa",
    description:
      "Track H-1B visa sponsors, browse international-friendly jobs, and access global immigration career guides.",
    tags: JSON.stringify(["International Students", "H-1B Sponsors", "Free Tool"]),
    externalUrl: "https://career.gatech.edu/interstride/",
    sortOrder: 12,
    content:
      "Discover U.S. and global employers with verified visa sponsorship histories.",
  },
  {
    slug: "gt-gtconnect",
    title: "GTConnect Alumni Network",
    category: "gt_link",
    roleTrack: "Networking",
    description:
      "Connect directly with alumni across every industry for mentorship, coffee chats, and career advice.",
    tags: JSON.stringify(["Alumni Mentors", "Networking", "Free Tool"]),
    externalUrl: "https://gtconnect.gatech.edu/",
    sortOrder: 13,
    content:
      "Search alumni by company, major, and industry to schedule 1-on-1 conversations.",
  },
  {
    slug: "gt-careershift",
    title: "CareerShift",
    category: "gt_link",
    roleTrack: "Job Search",
    description:
      "Search aggregated job boards and look up direct recruiter & hiring manager contact emails at target companies.",
    tags: JSON.stringify(["Recruiter Contacts", "Job Aggregator", "Free Tool"]),
    externalUrl: "https://gatech.careershift.com/",
    sortOrder: 14,
    content:
      "Find company contacts, track applications, and uncover hidden internship postings.",
  },
  {
    slug: "gt-career-center-careerbuzz",
    title: "CareerBuzz & Career Center Mock Interviews",
    category: "gt_link",
    roleTrack: "Job Board",
    description:
      "Campus job board for co-ops, internships, career fairs, advising, and 1-on-1 Career Center mock interviews.",
    tags: JSON.stringify(["Internships & Co-ops", "Advising", "Mock Interviews"]),
    externalUrl: "https://career.gatech.edu/careerbuzz",
    sortOrder: 15,
    content:
      "Book Career Center advising or mock interviews and apply directly to campus postings.",
  },
  {
    slug: "gt-steppingblocks-forage",
    title: "Steppingblocks, Forage & Focus 2",
    category: "gt_link",
    roleTrack: "Exploration",
    description:
      "Full undergrad career tools hub: Steppingblocks salary paths, Forage company simulations, GoinGlobal, and Focus 2.",
    tags: JSON.stringify(["Career Paths", "Simulations", "Undergrad Hub"]),
    externalUrl: "https://career.gatech.edu/undergrad-resources/",
    sortOrder: 16,
    content: "Access every free undergrad career planning tool in one directory.",
  },
  {
    slug: "gt-career-center-resume-guide",
    title: "Resume & Cover Letter Guidelines",
    category: "gt_link",
    roleTrack: "Standards",
    description:
      "Official formatting checklists, action verbs, and sample templates across majors.",
    tags: JSON.stringify(["Resume Standards", "Checklists"]),
    externalUrl: "https://career.gatech.edu/resumes-and-cover-letters",
    sortOrder: 17,
    content: "Reference formatting guidelines before submitting applications.",
  },

  // CoC Exclusive (CS & Computational Media)
  {
    slug: "coc-career-services-hub",
    title: "College of Computing Career Services",
    category: "coc_link",
    roleTrack: "CS & CM",
    description:
      "Dedicated computing career advising, tech-recruiter resume templates, and biannual CoC Career Fairs.",
    tags: JSON.stringify(["CoC Exclusive", "CS & CM", "Advising"]),
    externalUrl: "https://www.cc.gatech.edu/career-services",
    sortOrder: 20,
    content:
      "Access College of Computing Career Services for computing resume reviews and CoC Career Fair registration.",
  },
  {
    slug: "coc-resume-interview-prep",
    title: "CoC Technical Prep (Qwyse & Exponent)",
    category: "coc_link",
    roleTrack: "CS & CM",
    description:
      "Curated CoC resume templates plus free computing student access to technical and PM interview prep.",
    tags: JSON.stringify(["CoC Exclusive", "Interview Prep", "Templates"]),
    externalUrl: "https://www.cc.gatech.edu/student-career-resources",
    sortOrder: 21,
    content:
      "Explore CoC-vetted single-page templates and interview prep platforms.",
  },
  {
    slug: "coc-atdc-startup-board",
    title: "ATDC Tech Square Startup Jobs",
    category: "coc_link",
    roleTrack: "CS & CM",
    description:
      "Find engineering, product, and design internships at startups right in Tech Square.",
    tags: JSON.stringify(["CoC Exclusive", "Startups", "Atlanta"]),
    externalUrl: "https://atdc.org",
    sortOrder: 22,
    content: "Browse high-growth startups incubated in Tech Square.",
  },
];

async function main() {
  for (const resource of SEED_RESOURCES) {
    await prisma.careerResource.upsert({
      where: { slug: resource.slug },
      update: {
        title: resource.title,
        category: resource.category,
        roleTrack: resource.roleTrack,
        description: resource.description,
        tags: resource.tags,
        content: resource.content,
        externalUrl: resource.externalUrl ?? null,
        fileName: resource.fileName ?? null,
        sortOrder: resource.sortOrder,
      },
      create: {
        slug: resource.slug,
        title: resource.title,
        category: resource.category,
        roleTrack: resource.roleTrack,
        description: resource.description,
        tags: resource.tags,
        content: resource.content,
        externalUrl: resource.externalUrl ?? null,
        fileName: resource.fileName ?? null,
        sortOrder: resource.sortOrder,
      },
    });
  }

  console.log(`Synced ${SEED_RESOURCES.length} career resources.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
