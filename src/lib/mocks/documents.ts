export type DocumentType =
  | "transcript"
  | "plan"
  | "financial"
  | "appeal"
  | "recommendation"
  | "personal-statement"
  | "registration"
  | "audit"
  | "syllabus"
  | "other";

export type DocumentStatus =
  | "ai-processed"
  | "pending-review"
  | "awaiting-action"
  | "archived";

export interface DocumentRecord {
  id: string;
  name: string;
  type: DocumentType;
  studentId: string;
  studentName: string;
  studentInitials: string;
  studentHue: number;
  size: string;
  pageCount: number;
  uploadedAt: string;
  uploadedBy: string;
  status: DocumentStatus;
  aiSummary: string;
  keyFindings: string[];
  flagged?: boolean;
  shared?: boolean;
}

const ago = (d: number) =>
  new Date(Date.now() - d * 86_400_000).toISOString();

export const DOCUMENTS: DocumentRecord[] = [
  {
    id: "doc_001",
    name: "Transcript_F24_Chen_Maria.pdf",
    type: "transcript",
    studentId: "stu_000",
    studentName: "Maria Chen",
    studentInitials: "MC",
    studentHue: 200,
    size: "182 KB",
    pageCount: 3,
    uploadedAt: ago(8),
    uploadedBy: "Banner sync",
    status: "ai-processed",
    aiSummary:
      "Top-quartile GPA holding at 3.8 across the CS major sequence. No prerequisite gaps. One general-elective credit shows as transferred without GE tag — registrar follow-up recommended.",
    keyFindings: [
      "GPA 3.80 — top quartile of cohort",
      "8 of 12 major requirements complete",
      "1 GE-tag issue on PHIL 100",
    ],
    shared: true,
  },
  {
    id: "doc_002",
    name: "Academic_Plan_2026.pdf",
    type: "plan",
    studentId: "stu_000",
    studentName: "Maria Chen",
    studentInitials: "MC",
    studentHue: 200,
    size: "94 KB",
    pageCount: 2,
    uploadedAt: ago(15),
    uploadedBy: "Maria Reyes",
    status: "ai-processed",
    aiSummary:
      "On track for May 2026 graduation. Recommended honors capstone track addition. Summer-internship eligibility contingent on CS 410 registration before priority deadline.",
    keyFindings: [
      "May 2026 graduation track confirmed",
      "Honors capstone eligibility flagged",
      "Action: register CS 410 before priority deadline",
    ],
  },
  {
    id: "doc_003",
    name: "Aid_Renewal_O'Connor.pdf",
    type: "financial",
    studentId: "stu_001",
    studentName: "James O'Connor",
    studentInitials: "JO",
    studentHue: 30,
    size: "210 KB",
    pageCount: 4,
    uploadedAt: ago(2),
    uploadedBy: "James O'Connor",
    status: "awaiting-action",
    aiSummary:
      "Renewal incomplete — missing parental tax-return signature on page 3. Without resolution by June 1, fall aid disbursement will be delayed and trigger a registration hold.",
    keyFindings: [
      "Missing signature on page 3",
      "Deadline: June 1 (19 days out)",
      "Risk: registration hold on Aug 12",
    ],
    flagged: true,
  },
  {
    id: "doc_004",
    name: "Probation_Appeal_O'Connor.docx",
    type: "appeal",
    studentId: "stu_001",
    studentName: "James O'Connor",
    studentInitials: "JO",
    studentHue: 30,
    size: "62 KB",
    pageCount: 1,
    uploadedAt: ago(4),
    uploadedBy: "James O'Connor",
    status: "pending-review",
    aiSummary:
      "First-person appeal narrative citing family medical leave during Spring midterms. Aligns with the §4.2 hardship clause. Recommends a 1-term probationary plan with weekly advising check-ins.",
    keyFindings: [
      "Cites §4.2 hardship clause",
      "Family medical leave verified by HR",
      "Recommended: 1-term probation plan",
    ],
    flagged: true,
  },
  {
    id: "doc_005",
    name: "Capstone_Site_Letter_Patel.pdf",
    type: "recommendation",
    studentId: "stu_002",
    studentName: "Aisha Patel",
    studentInitials: "AP",
    studentHue: 250,
    size: "148 KB",
    pageCount: 2,
    uploadedAt: ago(12),
    uploadedBy: "Aisha Patel",
    status: "ai-processed",
    aiSummary:
      "Strong endorsement from Dr. Reyes at Mercy Hospital. Confirms the 120-hour placement and the practicum-coordinator handoff. No conditional language — clean recommendation.",
    keyFindings: [
      "120-hour placement confirmed",
      "Mercy Hospital · Dr. Reyes",
      "No conditional clauses",
    ],
    shared: true,
  },
  {
    id: "doc_006",
    name: "ME_330_Syllabus_Spring26.pdf",
    type: "syllabus",
    studentId: "stu_003",
    studentName: "Liam Thompson",
    studentInitials: "LT",
    studentHue: 140,
    size: "316 KB",
    pageCount: 6,
    uploadedAt: ago(22),
    uploadedBy: "Banner sync",
    status: "archived",
    aiSummary:
      "Mechanical Design II syllabus with 30% lab weight and a midterm-portfolio milestone. Three group projects scheduled across the term.",
    keyFindings: [
      "Lab attendance is 30% of grade",
      "Mid-term portfolio due March 18",
      "Three group projects",
    ],
  },
  {
    id: "doc_007",
    name: "Personal_Statement_Singh.pdf",
    type: "personal-statement",
    studentId: "stu_004",
    studentName: "Priya Singh",
    studentInitials: "PS",
    studentHue: 320,
    size: "78 KB",
    pageCount: 2,
    uploadedAt: ago(6),
    uploadedBy: "Priya Singh",
    status: "pending-review",
    aiSummary:
      "Healthcare-AI narrative with quantitative-economics undergrad context. Strong opening, but the closing 'why this program' paragraph reads generic — needs a specific faculty or course tie-in.",
    keyFindings: [
      "Strong opening hook",
      "Quant-econ background is well-leveraged",
      "Closing paragraph reads generic",
    ],
  },
  {
    id: "doc_008",
    name: "Course_Registration_F26.pdf",
    type: "registration",
    studentId: "stu_005",
    studentName: "Carlos Hernandez",
    studentInitials: "CH",
    studentHue: 80,
    size: "44 KB",
    pageCount: 1,
    uploadedAt: ago(1),
    uploadedBy: "Carlos Hernandez",
    status: "awaiting-action",
    aiSummary:
      "Fall registration submitted but includes CS 220 — student has not completed CS 121 prerequisite. Override needed from department chair or course swap recommended.",
    keyFindings: [
      "Missing CS 121 prerequisite",
      "Action: override or swap before Apr 1",
      "Alternative: CS 121 + CS 150 path",
    ],
    flagged: true,
  },
  {
    id: "doc_009",
    name: "Degree_Audit_Müller.pdf",
    type: "audit",
    studentId: "stu_006",
    studentName: "Sophia Müller",
    studentInitials: "SM",
    studentHue: 60,
    size: "204 KB",
    pageCount: 5,
    uploadedAt: ago(18),
    uploadedBy: "Banner sync",
    status: "ai-processed",
    aiSummary:
      "Public Health major audit clean. 92 of 120 credits earned. Practicum-site selection pending; otherwise eligible for May 2027 graduation.",
    keyFindings: [
      "92 / 120 credits complete",
      "Practicum site pending",
      "Cum laude track (3.7+ GPA)",
    ],
  },
  {
    id: "doc_010",
    name: "Transcript_Brown_Marcus.pdf",
    type: "transcript",
    studentId: "stu_007",
    studentName: "Marcus Brown",
    studentInitials: "MB",
    studentHue: 12,
    size: "176 KB",
    pageCount: 3,
    uploadedAt: ago(3),
    uploadedBy: "Banner sync",
    status: "ai-processed",
    aiSummary:
      "GPA 1.9 — below probation threshold of 2.0. Two failed core courses (COM 220, COM 305) need retake. Probation conversation triggered.",
    keyFindings: [
      "GPA 1.9 — below 2.0 probation",
      "2 core courses to retake",
      "Required: probation conversation",
    ],
    flagged: true,
  },
  {
    id: "doc_011",
    name: "Grad_School_LoR_Diaz.pdf",
    type: "recommendation",
    studentId: "stu_008",
    studentName: "Elena Diaz",
    studentInitials: "ED",
    studentHue: 280,
    size: "92 KB",
    pageCount: 2,
    uploadedAt: ago(9),
    uploadedBy: "Maria Reyes",
    status: "ai-processed",
    aiSummary:
      "Strong recommendation letter from Maria Reyes for graduate psychology programs. Cites three specific research moments and explicit comparison to top-decile alumni.",
    keyFindings: [
      "Three specific research moments cited",
      "Comparison to top-decile alumni",
      "Word-count: 612 (within recommended range)",
    ],
    shared: true,
  },
  {
    id: "doc_012",
    name: "Aid_Verification_Kim.pdf",
    type: "financial",
    studentId: "stu_009",
    studentName: "Daniel Kim",
    studentInitials: "DK",
    studentHue: 240,
    size: "120 KB",
    pageCount: 3,
    uploadedAt: ago(14),
    uploadedBy: "Aid office",
    status: "ai-processed",
    aiSummary:
      "Need-based aid renewed for AY 2026-27. Verification complete; no further action required from advisor. Auto-flagged the new external-work-study hour limit.",
    keyFindings: [
      "Aid renewed for 2026-27",
      "Work-study hour cap: 20/week",
      "No advisor action required",
    ],
  },
  {
    id: "doc_013",
    name: "Reintegration_Plan_Walker.pdf",
    type: "plan",
    studentId: "stu_010",
    studentName: "Zoe Walker",
    studentInitials: "ZW",
    studentHue: 100,
    size: "108 KB",
    pageCount: 2,
    uploadedAt: ago(20),
    uploadedBy: "Elena Volkov",
    status: "pending-review",
    aiSummary:
      "Returns from medical leave with a 12-credit load and bi-weekly counseling-center check-ins. AI recommends pairing with a peer mentor through Apr.",
    keyFindings: [
      "12 credits (reduced load)",
      "Bi-weekly counseling appointments",
      "Recommended: peer mentor through April",
    ],
  },
  {
    id: "doc_014",
    name: "Lab_Attendance_Recovery_Rivera.pdf",
    type: "plan",
    studentId: "stu_011",
    studentName: "Tomás Rivera",
    studentInitials: "TR",
    studentHue: 14,
    size: "56 KB",
    pageCount: 1,
    uploadedAt: ago(7),
    uploadedBy: "Daniel Park",
    status: "awaiting-action",
    aiSummary:
      "Lab attendance plan with 3-week makeup schedule and a contingency for the missed virology unit. Student signature pending.",
    keyFindings: [
      "3-week makeup schedule",
      "Virology unit covered separately",
      "Awaiting student signature",
    ],
  },
  {
    id: "doc_015",
    name: "Honors_Application_Tanaka.pdf",
    type: "other",
    studentId: "stu_012",
    studentName: "Hana Tanaka",
    studentInitials: "HT",
    studentHue: 180,
    size: "182 KB",
    pageCount: 4,
    uploadedAt: ago(11),
    uploadedBy: "Hana Tanaka",
    status: "ai-processed",
    aiSummary:
      "Math-honors application with two faculty recommendations and a 3.9 GPA. Strong fit for the senior thesis track. AI flagged a single typo on page 2.",
    keyFindings: [
      "GPA 3.9 (top decile)",
      "Two faculty recs attached",
      "Note: typo on page 2",
    ],
    shared: true,
  },
  {
    id: "doc_016",
    name: "Probation_Appeal_Holm.pdf",
    type: "appeal",
    studentId: "stu_020",
    studentName: "Mira Holm",
    studentInitials: "MH",
    studentHue: 200,
    size: "84 KB",
    pageCount: 2,
    uploadedAt: ago(5),
    uploadedBy: "Mira Holm",
    status: "pending-review",
    aiSummary:
      "Probation appeal cites work-hour increase and roommate transition. Documentation is thin — recommend follow-up to gather evidence before committee review.",
    keyFindings: [
      "Work hours doubled in spring",
      "Documentation sparse",
      "Recommended: request additional evidence",
    ],
    flagged: true,
  },
  {
    id: "doc_017",
    name: "Capstone_Scope_Park_Jamal.pdf",
    type: "plan",
    studentId: "stu_023",
    studentName: "Jamal Park",
    studentInitials: "JP",
    studentHue: 70,
    size: "144 KB",
    pageCount: 3,
    uploadedAt: ago(16),
    uploadedBy: "Marcus Cohen",
    status: "ai-processed",
    aiSummary:
      "Capstone scope narrowed from 'real-time CV pipeline for clinical imaging' to a single-modality MVP. Sponsor signed off. Risk: timeline still tight for May defense.",
    keyFindings: [
      "Scope reduced to single modality",
      "Sponsor approved revised scope",
      "Risk: May defense timeline",
    ],
  },
  {
    id: "doc_018",
    name: "Aid_Renewal_Khan.pdf",
    type: "financial",
    studentId: "stu_026",
    studentName: "Naomi Khan",
    studentInitials: "NK",
    studentHue: 340,
    size: "228 KB",
    pageCount: 4,
    uploadedAt: ago(13),
    uploadedBy: "Aid office",
    status: "awaiting-action",
    aiSummary:
      "Aid renewal flagged due to two retake attempts on the same core course. SAP (Satisfactory Academic Progress) appeal required before disbursement.",
    keyFindings: [
      "SAP appeal required",
      "Two retake attempts in core",
      "Disbursement on hold",
    ],
    flagged: true,
  },
];

export const findDocument = (id: string) =>
  DOCUMENTS.find((d) => d.id === id);
