export type RiskLevel = "critical" | "high" | "medium" | "low";

export interface CourseRow {
  code: string;
  title: string;
  instructor: string;
  grade: string;
  trend: "up" | "down" | "flat";
  mastery: number;
}

export interface NoteRow {
  id: string;
  author: string;
  ts: string;
  body: string;
}

export interface OutreachRow {
  id: string;
  channel: "email" | "sms" | "call";
  subject: string;
  sent: string;
  status: "delivered" | "opened" | "replied" | "bounced";
  preview?: string;
}

export interface DocumentRow {
  id: string;
  name: string;
  type: "transcript" | "plan" | "appeal" | "financial" | "other";
  size: string;
  addedAt: string;
}

export interface EngagementEvent {
  ts: string;
  channel: string;
  summary: string;
}

export interface Student {
  id: string;
  sisId: string;
  name: string;
  email: string;
  initials: string;
  avatarHue: number;
  program: string;
  year: 1 | 2 | 3 | 4;
  gpa: number;
  riskLevel: RiskLevel;
  riskScore: number;
  riskFactors: string[];
  attendance: number;
  completionRate: number;
  lastContactDays: number;
  nextAction: string;
  advisor: string;
  meetingsThisTerm: number;
  outreachOpenRate: number;
  startedAt: string;
  expectedGrad: string;
  creditsEarned: number;
  creditsRequired: number;
  courses: CourseRow[];
  notes: NoteRow[];
  outreachHistory: OutreachRow[];
  documents: DocumentRow[];
  engagement: EngagementEvent[];
}

const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const make = (
  i: number,
  name: string,
  email: string,
  program: string,
  year: 1 | 2 | 3 | 4,
  gpa: number,
  risk: RiskLevel,
  riskScore: number,
  riskFactors: string[],
  attendance: number,
  completion: number,
  lastDays: number,
  next: string,
  advisor: string,
  courses: CourseRow[],
  outreach: OutreachRow[],
  notes: NoteRow[],
  docs: DocumentRow[],
  engagement: EngagementEvent[],
): Student => {
  const sisId = `S-${String(20240 + i).padStart(5, "0")}`;
  const startedAt = `2022-09-0${(i % 9) + 1}`;
  const expectedGrad = `${2026 + (4 - year)}-05-15`;
  const creditsRequired = 120;
  const creditsEarned = Math.max(8, Math.round(((year - 1) * 30) + (gpa / 4) * 24));
  return {
    id: `stu_${i.toString().padStart(3, "0")}`,
    sisId,
    name,
    email,
    initials: initialsOf(name),
    avatarHue: (i * 47) % 360,
    program,
    year,
    gpa,
    riskLevel: risk,
    riskScore,
    riskFactors,
    attendance,
    completionRate: completion,
    lastContactDays: lastDays,
    nextAction: next,
    advisor,
    meetingsThisTerm: Math.max(0, 4 - Math.floor(riskScore / 28)),
    outreachOpenRate: Math.min(98, 60 + ((100 - riskScore) % 35)),
    startedAt,
    expectedGrad,
    creditsEarned,
    creditsRequired,
    courses,
    outreachHistory: outreach,
    notes,
    documents: docs,
    engagement,
  };
};

const ADVISORS = ["Maria Reyes", "Daniel Park", "Elena Volkov", "Marcus Cohen"];

const baseCourses = (program: string, gpa: number): CourseRow[] => {
  const palette: Record<string, CourseRow[]> = {
    "Computer Science": [
      { code: "CS 220", title: "Data Structures", instructor: "Prof. Adler", grade: gpa > 3 ? "A-" : gpa > 2.5 ? "B" : "C+ ", trend: gpa > 2.7 ? "up" : "down", mastery: Math.round(gpa * 22) },
      { code: "CS 330", title: "Algorithms", instructor: "Prof. Rao", grade: gpa > 3.2 ? "A" : "B-", trend: "flat", mastery: Math.round(gpa * 21) },
      { code: "MATH 240", title: "Discrete Math", instructor: "Prof. Klein", grade: gpa > 3 ? "A-" : "C", trend: gpa > 3 ? "up" : "down", mastery: Math.round(gpa * 19) },
      { code: "ENG 210", title: "Technical Writing", instructor: "Prof. Hayes", grade: "B+ ", trend: "up", mastery: 78 },
    ],
    Nursing: [
      { code: "NUR 310", title: "Pathophysiology", instructor: "Prof. Singh", grade: gpa > 3 ? "A-" : "C+ ", trend: "down", mastery: Math.round(gpa * 22) },
      { code: "NUR 320", title: "Pharmacology", instructor: "Prof. Okafor", grade: gpa > 2.8 ? "B" : "C", trend: "flat", mastery: Math.round(gpa * 20) },
      { code: "BIO 250", title: "Anatomy II", instructor: "Prof. Diaz", grade: "B+ ", trend: "up", mastery: 81 },
      { code: "NUR 305", title: "Clinical Practicum", instructor: "Prof. Reyes", grade: gpa > 3 ? "A" : "B", trend: "up", mastery: 85 },
    ],
    "Business Administration": [
      { code: "BUS 210", title: "Microeconomics", instructor: "Prof. Müller", grade: gpa > 3 ? "A-" : "C+ ", trend: gpa > 3 ? "up" : "down", mastery: Math.round(gpa * 21) },
      { code: "ACC 200", title: "Financial Accounting", instructor: "Prof. Tanaka", grade: gpa > 2.8 ? "B" : "C", trend: "flat", mastery: Math.round(gpa * 19) },
      { code: "BUS 300", title: "Org Behavior", instructor: "Prof. Khan", grade: "B+ ", trend: "up", mastery: 79 },
      { code: "STAT 220", title: "Business Stats", instructor: "Prof. Adler", grade: gpa > 3 ? "A" : "C+ ", trend: "up", mastery: Math.round(gpa * 22) },
    ],
  };
  return (
    palette[program] ?? [
      { code: "GEN 101", title: "Foundations", instructor: "Prof. Cohen", grade: "B", trend: "flat", mastery: 76 },
      { code: "GEN 210", title: "Critical Thinking", instructor: "Prof. Lopez", grade: "B+ ", trend: "up", mastery: 82 },
      { code: "GEN 220", title: "Quant Reasoning", instructor: "Prof. Park", grade: gpa > 3 ? "A-" : "C", trend: gpa > 3 ? "up" : "down", mastery: Math.round(gpa * 20) },
      { code: "GEN 240", title: "Research Methods", instructor: "Prof. Sharma", grade: "B", trend: "up", mastery: 77 },
    ]
  );
};

const baseOutreach = (riskLevel: RiskLevel): OutreachRow[] => {
  const today = new Date();
  const iso = (d: Date) => d.toISOString();
  const ago = (n: number) => new Date(today.getTime() - n * 86400_000);
  const base: OutreachRow[] = [
    {
      id: "o1",
      channel: "email",
      subject: "Mid-term check-in: how are you doing? ",
      sent: iso(ago(8)),
      status: "opened",
      preview: "Hi — I noticed your recent quiz dipped below your average…",
    },
    {
      id: "o2",
      channel: "sms",
      subject: "Tutoring slot reminder",
      sent: iso(ago(15)),
      status: "delivered",
      preview: "Quick reminder: your tutoring slot is Wednesday 4pm.",
    },
    {
      id: "o3",
      channel: "call",
      subject: "Voicemail: financial-aid clarification",
      sent: iso(ago(22)),
      status: "delivered",
      preview: "Left a voicemail re: aid renewal deadline.",
    },
  ];
  if (riskLevel === "critical" || riskLevel === "high") {
    base.unshift({
      id: "o0",
      channel: "email",
      subject: "Urgent: let's connect this week",
      sent: iso(ago(2)),
      status: riskLevel === "critical" ? "bounced" : "opened",
      preview: "We've reserved a 1:1 slot for you this Friday — please confirm.",
    });
  }
  return base;
};

const baseNotes = (riskLevel: RiskLevel): NoteRow[] => {
  const today = new Date();
  const ago = (n: number) => new Date(today.getTime() - n * 86400_000).toISOString();
  return [
    {
      id: "n1",
      author: "Maria Reyes",
      ts: ago(4),
      body:
        riskLevel === "critical"
          ? "Disclosed financial pressure. Needs urgent aid-office referral and reduced course load conversation."
          : "Discussed midterm strategy. Student is open to peer-tutoring referral for the analytics block.",
    },
    {
      id: "n2",
      author: "Daniel Park",
      ts: ago(28),
      body: "Initial intake — career interest tilted toward applied research. Flagged interest in summer internship.",
    },
  ];
};

const baseDocs: DocumentRow[] = [
  { id: "d1", name: "Transcript_F24.pdf", type: "transcript", size: "182 KB", addedAt: "2025-12-12" },
  { id: "d2", name: "Academic_Plan_2026.pdf", type: "plan", size: "94 KB", addedAt: "2026-01-08" },
  { id: "d3", name: "Aid_Renewal_Form.pdf", type: "financial", size: "210 KB", addedAt: "2026-02-22" },
];

const baseEngagement = (riskScore: number): EngagementEvent[] => {
  const today = new Date();
  const ago = (n: number) => new Date(today.getTime() - n * 86400_000).toISOString();
  return [
    { ts: ago(2), channel: "Canvas", summary: "Submitted weekly reflection — late by 2 days" },
    { ts: ago(5), channel: "LMS Quiz", summary: `Module 4 quiz score: ${100 - riskScore}%` },
    { ts: ago(9), channel: "Office hours", summary: "Attended virtual office hours (12 min)" },
    { ts: ago(14), channel: "Email", summary: "Replied to advisor outreach" },
    { ts: ago(21), channel: "Attendance", summary: "Missed 2 lectures this week" },
  ];
};

export const STUDENTS: Student[] = (() => {
  const rows: Array<[
    string,
    string,
    string,
    1 | 2 | 3 | 4,
    number,
    RiskLevel,
    number,
    string[],
    number,
    number,
    number,
    string,
    string,
  ]> = [
    ["Maria Chen", "maria.chen@northstaru.edu", "Computer Science", 3, 3.8, "low", 14, ["Strong attendance", "Consistent submissions"], 96, 94, 6, "Confirm summer internship plan", ADVISORS[0]],
    ["James O'Connor", "james.oconnor@northstaru.edu", "Business Administration", 2, 2.1, "critical", 88, ["3 missed assignments", "Failing midterms", "Aid renewal at risk"], 62, 48, 21, "Urgent: schedule retention call", ADVISORS[0]],
    ["Aisha Patel", "aisha.patel@northstaru.edu", "Nursing", 4, 3.6, "low", 18, ["Capstone on track"], 92, 91, 9, "Capstone showcase prep", ADVISORS[2]],
    ["Liam Thompson", "liam.thompson@northstaru.edu", "Mechanical Engineering", 2, 2.4, "high", 71, ["Missed lab attendance", "Below cohort average"], 68, 60, 18, "Refer to engineering tutoring lab", ADVISORS[1]],
    ["Priya Singh", "priya.singh@northstaru.edu", "Data Science", 3, 3.4, "medium", 42, ["Slight GPA dip last term"], 88, 80, 12, "Mid-term outreach: reinforce momentum", ADVISORS[0]],
    ["Carlos Hernandez", "carlos.hernandez@northstaru.edu", "Computer Science", 1, 3.1, "medium", 38, ["Adjusting from transfer"], 85, 78, 7, "Transfer-credit audit follow-up", ADVISORS[3]],
    ["Sophia Müller", "sophia.muller@northstaru.edu", "Public Health", 3, 3.7, "low", 16, ["High engagement"], 95, 92, 11, "Practicum site selection", ADVISORS[2]],
    ["Marcus Brown", "marcus.brown@northstaru.edu", "Communications", 2, 1.9, "critical", 91, ["GPA below probation threshold", "No advisor visit this term"], 55, 42, 34, "Probation conversation required", ADVISORS[3]],
    ["Elena Diaz", "elena.diaz@northstaru.edu", "Psychology", 4, 3.5, "low", 22, ["Strong applied work"], 91, 88, 5, "Grad-school recommendation letters", ADVISORS[0]],
    ["Daniel Kim", "daniel.kim@northstaru.edu", "Finance", 2, 2.8, "medium", 49, ["Light engagement in stats course"], 80, 74, 15, "Schedule mid-term check-in", ADVISORS[1]],
    ["Zoe Walker", "zoe.walker@northstaru.edu", "Education", 3, 3.0, "medium", 44, ["Newly returned from leave"], 78, 76, 19, "Reintegration plan touchpoint", ADVISORS[2]],
    ["Tomás Rivera", "tomas.rivera@northstaru.edu", "Biology", 2, 2.3, "high", 74, ["Skipped two recent labs"], 64, 58, 16, "Lab attendance recovery plan", ADVISORS[1]],
    ["Hana Tanaka", "hana.tanaka@northstaru.edu", "Mathematics", 4, 3.9, "low", 12, ["Honors track, stable"], 97, 95, 4, "Award nomination drafting", ADVISORS[0]],
    ["Noah Cohen", "noah.cohen@northstaru.edu", "Computer Science", 3, 2.9, "medium", 53, ["GPA edging downward"], 81, 75, 13, "Career-services intro", ADVISORS[3]],
    ["Yara Ahmed", "yara.ahmed@northstaru.edu", "Business Administration", 1, 3.2, "low", 21, ["Engaged in onboarding"], 89, 83, 8, "First-year reflection survey", ADVISORS[0]],
    ["Kenji Suzuki", "kenji.suzuki@northstaru.edu", "Mechanical Engineering", 4, 3.4, "low", 24, ["Senior design on schedule"], 90, 87, 7, "Capstone presentation review", ADVISORS[1]],
    ["Imani Adebayo", "imani.adebayo@northstaru.edu", "Nursing", 3, 2.6, "high", 67, ["Clinical hours behind cohort"], 71, 64, 17, "Add supplemental clinical hours", ADVISORS[2]],
    ["Ethan Wright", "ethan.wright@northstaru.edu", "Data Science", 2, 2.2, "high", 79, ["Two failed quizzes this month"], 66, 59, 20, "Tutoring referral + study plan", ADVISORS[3]],
    ["Lucia Costa", "lucia.costa@northstaru.edu", "Communications", 3, 3.3, "medium", 41, ["Strong portfolio work"], 86, 82, 10, "Internship review session", ADVISORS[0]],
    ["Ravi Sharma", "ravi.sharma@northstaru.edu", "Finance", 4, 3.6, "low", 19, ["Capstone team lead"], 93, 89, 6, "Final transcript audit", ADVISORS[1]],
    ["Mira Holm", "mira.holm@northstaru.edu", "Public Health", 2, 1.8, "critical", 92, ["Probation history", "No engagement signals"], 51, 39, 30, "Mandated retention meeting", ADVISORS[2]],
    ["Andre Russo", "andre.russo@northstaru.edu", "Education", 3, 3.1, "medium", 39, ["Switched programs last term"], 84, 78, 14, "New-major path conversation", ADVISORS[3]],
    ["Olivia Bauer", "olivia.bauer@northstaru.edu", "Psychology", 1, 3.5, "low", 17, ["Strong start"], 92, 86, 9, "First-year mentor pairing", ADVISORS[0]],
    ["Jamal Park", "jamal.park@northstaru.edu", "Computer Science", 4, 3.0, "medium", 47, ["Capstone scope at risk"], 82, 77, 12, "Capstone scope review", ADVISORS[3]],
    ["Camila Mendez", "camila.mendez@northstaru.edu", "Biology", 3, 3.8, "low", 15, ["Research assistant role"], 95, 91, 5, "Lab publication discussion", ADVISORS[1]],
    ["Felix Garcia", "felix.garcia@northstaru.edu", "Mathematics", 2, 2.5, "medium", 51, ["Drop in office-hour visits"], 77, 71, 16, "Re-engage with TA hours", ADVISORS[0]],
    ["Naomi Khan", "naomi.khan@northstaru.edu", "Nursing", 2, 2.0, "critical", 89, ["Failed core course twice"], 58, 45, 26, "Course retake roadmap meeting", ADVISORS[2]],
    ["Simon Jensen", "simon.jensen@northstaru.edu", "Mechanical Engineering", 3, 3.2, "low", 25, ["Steady progress"], 88, 84, 8, "Co-op application support", ADVISORS[1]],
    ["Anya Volkov", "anya.volkov@northstaru.edu", "Data Science", 4, 3.7, "low", 13, ["Top-quartile performance"], 96, 93, 4, "Industry-mentor introduction", ADVISORS[0]],
    ["Mateo Lopez", "mateo.lopez@northstaru.edu", "Business Administration", 3, 2.7, "medium", 55, ["Distracted by external work hours"], 79, 72, 18, "Work–study hour rebalance", ADVISORS[3]],
    ["Ines Morales", "ines.morales@northstaru.edu", "Communications", 2, 3.3, "low", 27, ["Engaged in student org"], 90, 85, 11, "Leadership track mentor intro", ADVISORS[0]],
    ["Owen Nguyen", "owen.nguyen@northstaru.edu", "Public Health", 4, 2.6, "high", 64, ["Capstone milestone delayed"], 73, 66, 19, "Capstone recovery plan", ADVISORS[2]],
  ];
  return rows.map((r, i) =>
    make(
      i,
      r[0],
      r[1],
      r[2],
      r[3],
      r[4],
      r[5],
      r[6],
      r[7],
      r[8],
      r[9],
      r[10],
      r[11],
      r[12],
      baseCourses(r[2], r[4]),
      baseOutreach(r[5]),
      baseNotes(r[5]),
      baseDocs,
      baseEngagement(r[6]),
    ),
  );
})();

export const findStudent = (id: string): Student | undefined =>
  STUDENTS.find((s) => s.id === id);

export const RISK_ORDER: RiskLevel[] = ["critical", "high", "medium", "low"];
