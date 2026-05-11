export interface AuditEntry {
  id: string;
  ts: string;
  actor: string;
  action: string;
  resource: string;
  persona: string;
  ip: string;
  meta?: string;
}

export interface UsageDay {
  day: string;
  prompts: number;
  tokens: number; // in thousands
  cost: number;
}

export interface DeptCost {
  dept: string;
  cost: number;
  tokens: number; // in thousands
}

export interface PolicyVersion {
  id: string;
  version: string;
  date: string;
  author: string;
  status: "published" | "draft" | "review";
  summary: string;
  body: string;
}

export interface Connector {
  id: string;
  name: string;
  category: "SIS" | "LMS" | "CRM" | "Identity" | "Communications";
  vendor: string;
  status: "connected" | "needs-attention" | "not-connected";
  lastSync: string;
  records: number | null;
  notes: string;
  icon: string;
}

export interface UserRow {
  id: string;
  name: string;
  email: string;
  initials: string;
  hue: number;
  role: "advisor" | "recruiter" | "faculty" | "it" | "admin" | "owner";
  status: "active" | "invited" | "deactivated";
  lastActive: string;
  ssoMethod: "Okta" | "Azure AD" | "Google" | "SAML";
}

export interface TrainingResource {
  id: string;
  title: string;
  type: "workshop" | "video" | "doc" | "forum";
  duration?: string;
  description: string;
  audience: string[];
  href: string;
}

const ago = (d: number) =>
  new Date(Date.now() - d * 86_400_000).toISOString();

export const AUDIT_LOG: AuditEntry[] = [
  { id: "al1", ts: ago(0.05), actor: "maria.reyes@northstaru.edu", action: "Drafted outreach", resource: "12 students · bulk", persona: "advisor", ip: "10.1.4.22" },
  { id: "al2", ts: ago(0.1), actor: "ai-co-pilot", action: "Auto-triaged tickets", resource: "14 tickets", persona: "it", ip: "internal", meta: "Confidence avg: 0.82" },
  { id: "al3", ts: ago(0.18), actor: "daniel.park@northstaru.edu", action: "Modified policy", resource: "Retention clause v3.2 (draft)", persona: "admin", ip: "10.1.7.5" },
  { id: "al4", ts: ago(0.4), actor: "elena.volkov@northstaru.edu", action: "Generated quiz", resource: "BIO 250 module 4", persona: "faculty", ip: "10.1.8.13" },
  { id: "al5", ts: ago(0.55), actor: "ai-co-pilot", action: "Flagged for review", resource: "Output #4831 · tone risk", persona: "system", ip: "internal", meta: "Routed to human reviewer" },
  { id: "al6", ts: ago(0.9), actor: "marcus.cohen@northstaru.edu", action: "Viewed student profile", resource: "stu_002 · James O'Connor", persona: "advisor", ip: "10.1.4.41" },
  { id: "al7", ts: ago(1.4), actor: "system", action: "SIS sync complete", resource: "286 records updated", persona: "system", ip: "internal" },
  { id: "al8", ts: ago(2.1), actor: "elena.volkov@northstaru.edu", action: "Exported audit log", resource: "Week 19 · CSV", persona: "admin", ip: "10.1.7.12" },
  { id: "al9", ts: ago(2.5), actor: "daniel.park@northstaru.edu", action: "Sent campaign", resource: "Spring 2026 grad-program · 412 prospects", persona: "recruiter", ip: "10.1.5.9" },
  { id: "al10", ts: ago(3.2), actor: "ai-co-pilot", action: "Re-scored prospects", resource: "84 prospects", persona: "recruiter", ip: "internal" },
  { id: "al11", ts: ago(4.0), actor: "system", action: "Risk score recompute", resource: "312 students · 4 escalated", persona: "system", ip: "internal" },
  { id: "al12", ts: ago(5.5), actor: "olivia.pham@northstaru.edu", action: "Submitted ticket", resource: "T-10481 · Printer offline", persona: "user", ip: "10.1.9.3" },
  { id: "al13", ts: ago(6.0), actor: "ai-co-pilot", action: "Generated script", resource: "AD password reset · vetted", persona: "it", ip: "internal" },
  { id: "al14", ts: ago(6.5), actor: "system", action: "SAML cert rotated", resource: "Azure AD identity provider", persona: "system", ip: "internal" },
];

export const USAGE_30D: UsageDay[] = Array.from({ length: 30 }, (_, i) => {
  const day = new Date();
  day.setDate(day.getDate() - (29 - i));
  const ramp = 1 + i * 0.025;
  const wkdayBoost = [0, 6].includes(day.getDay()) ? 0.6 : 1;
  const prompts = Math.round((600 + Math.sin(i / 3) * 90 + i * 12) * wkdayBoost);
  const tokens = Math.round(prompts * 1.4 * ramp);
  const cost = Math.round((tokens * 0.0009) * 100) / 100;
  return {
    day: day.toISOString().slice(0, 10),
    prompts,
    tokens,
    cost,
  };
});

export const COST_BY_DEPT: DeptCost[] = [
  { dept: "Advising", cost: 712, tokens: 7820 },
  { dept: "Admissions", cost: 482, tokens: 5260 },
  { dept: "Faculty", cost: 538, tokens: 5980 },
  { dept: "IT", cost: 248, tokens: 2810 },
  { dept: "Administration", cost: 204, tokens: 2240 },
];

export const POLICIES: PolicyVersion[] = [
  {
    id: "pol-1",
    version: "v3.2 — Draft",
    date: "2026-05-08",
    author: "Compliance",
    status: "review",
    summary: "Tightens citation requirements; revises FERPA-aligned retention clause to require human approval on any student-data export.",
    body: `# AI Use Policy — v3.2 (Draft)

## 1. Scope
This policy governs the use of AI co-pilots across all personas and tenants of Northstar University.

## 2. Citation requirement
**Every** AI-generated output that references a student record, institutional policy, or KB article **must** include at least one inline citation. The citation is rendered alongside the output and recorded in the audit log.

## 3. Data retention
Student-data exports require a human approver in the workflow. The approver is logged in the audit trail and receives a notification on each export.

## 4. Bias review
Outputs flagged by the bias-review queue are routed to a designated human reviewer within four business hours.

## 5. Prohibited uses
- Generation of disciplinary recommendations without human review
- Automated tuition/aid decisions
- Disclosure of student records to non-authorized parties

## 6. Exceptions
Exceptions require sign-off from the AI Governance committee chair.`,
  },
  {
    id: "pol-2",
    version: "v3.1 — Published",
    date: "2026-03-15",
    author: "Compliance",
    status: "published",
    summary: "Initial citation-on-by-default rollout. Established the bias-review queue.",
    body: `# AI Use Policy — v3.1\n\nEstablishes the bias-review queue and citation-on-by-default behavior.\n\n…(redacted summary for brevity)…`,
  },
];

export const CONNECTORS: Connector[] = [
  { id: "banner", name: "Ellucian Banner", category: "SIS", vendor: "Ellucian", status: "connected", lastSync: "2 minutes ago", records: 12_840, notes: "Nightly ETL · webhook for changes", icon: "Database" },
  { id: "canvas", name: "Canvas LMS", category: "LMS", vendor: "Instructure", status: "connected", lastSync: "11 minutes ago", records: 4_120, notes: "LTI 1.3 deep-link enabled", icon: "BookOpen" },
  { id: "slate", name: "Slate by Technolutions", category: "CRM", vendor: "Slate", status: "connected", lastSync: "1 hour ago", records: 8_200, notes: "Admissions pipeline · two-way sync", icon: "Users" },
  { id: "okta", name: "Okta", category: "Identity", vendor: "Okta", status: "connected", lastSync: "live", records: null, notes: "SAML 2.0 · MFA enforced", icon: "ShieldCheck" },
  { id: "azure", name: "Azure AD", category: "Identity", vendor: "Microsoft", status: "needs-attention", lastSync: "yesterday", records: null, notes: "Cert renewed 19h ago — verify success on Monday", icon: "ShieldAlert" },
  { id: "sendgrid", name: "SendGrid", category: "Communications", vendor: "Twilio", status: "connected", lastSync: "active", records: null, notes: "Outreach engine sender", icon: "Mail" },
  { id: "twilio", name: "Twilio SMS", category: "Communications", vendor: "Twilio", status: "connected", lastSync: "active", records: null, notes: "SMS reminders + outreach", icon: "MessageSquare" },
  { id: "salesforce", name: "Salesforce Education Cloud", category: "CRM", vendor: "Salesforce", status: "not-connected", lastSync: "—", records: null, notes: "Optional · for institutions standardizing on Salesforce", icon: "Building2" },
];

export const TENANT_USERS: UserRow[] = [
  { id: "u1", name: "Maria Reyes", email: "maria.reyes@northstaru.edu", initials: "MR", hue: 200, role: "owner", status: "active", lastActive: "Just now", ssoMethod: "Okta" },
  { id: "u2", name: "Daniel Park", email: "daniel.park@northstaru.edu", initials: "DP", hue: 30, role: "advisor", status: "active", lastActive: "12 min ago", ssoMethod: "Okta" },
  { id: "u3", name: "Elena Volkov", email: "elena.volkov@northstaru.edu", initials: "EV", hue: 280, role: "faculty", status: "active", lastActive: "2 hours ago", ssoMethod: "Azure AD" },
  { id: "u4", name: "Marcus Cohen", email: "marcus.cohen@northstaru.edu", initials: "MC", hue: 100, role: "advisor", status: "active", lastActive: "Yesterday", ssoMethod: "Okta" },
  { id: "u5", name: "Olivia Pham", email: "olivia.pham@northstaru.edu", initials: "OP", hue: 340, role: "admin", status: "active", lastActive: "3 days ago", ssoMethod: "Google" },
  { id: "u6", name: "Hassan Yousef", email: "hassan.yousef@northstaru.edu", initials: "HY", hue: 60, role: "recruiter", status: "invited", lastActive: "—", ssoMethod: "Okta" },
  { id: "u7", name: "Quinn Walker", email: "quinn.walker@northstaru.edu", initials: "QW", hue: 160, role: "it", status: "active", lastActive: "5 hours ago", ssoMethod: "SAML" },
  { id: "u8", name: "Bea Holm", email: "bea.holm@northstaru.edu", initials: "BH", hue: 14, role: "faculty", status: "deactivated", lastActive: "Apr 12", ssoMethod: "Azure AD" },
];

export const TRAINING_RESOURCES: TrainingResource[] = [
  { id: "tr1", title: "AI for Academic Advisors — Workshop Series", type: "workshop", duration: "3 sessions × 60 min", description: "Hands-on training to drive adoption of AI co-pilots across the advising team. Includes prompt-design clinic.", audience: ["advisor"], href: "#" },
  { id: "tr2", title: "Recruiter Playbook — Lead Scoring Deep-Dive", type: "video", duration: "22 min", description: "What the lead-scoring model looks at, how to interpret 'why this score', and when to override.", audience: ["recruiter"], href: "#" },
  { id: "tr3", title: "AI Playbook for Higher Education Leadership", type: "doc", description: "The 24-page playbook this product is built on. Use it as the change-management north star.", audience: ["advisor", "recruiter", "faculty", "it", "admin"], href: "#" },
  { id: "tr4", title: "Faculty: Generating Aligned Assessments", type: "workshop", duration: "90 min", description: "Workshop on generating Bloom's-taxonomy aligned quizzes and rubrics that survive accreditation review.", audience: ["faculty"], href: "#" },
  { id: "tr5", title: "Governance Forum — May 2026", type: "forum", description: "Monthly community forum for AI Governance committee chairs across the consortium.", audience: ["admin"], href: "#" },
  { id: "tr6", title: "IT: AI-Drafted Scripts — Vetting Checklist", type: "doc", description: "10-minute checklist before any AI-generated script touches production.", audience: ["it"], href: "#" },
];
