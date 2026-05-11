import type { PersonaId } from "@/lib/persona/types";

export interface ActivityItem {
  id: string;
  ts: string;
  type: "outreach" | "ai" | "system" | "meeting" | "ticket" | "policy";
  title: string;
  body: string;
  actor: string;
}

const today = new Date();
const ago = (h: number) =>
  new Date(today.getTime() - h * 3_600_000).toISOString();

export const ACTIVITY: Record<PersonaId, ActivityItem[]> = {
  advisor: [
    { id: "a1", ts: ago(0.5), type: "ai", title: "AI drafted outreach for 12 at-risk students", body: "All drafts cite the Spring 2026 retention policy. Awaiting your review.", actor: "AI co-pilot" },
    { id: "a2", ts: ago(1.5), type: "meeting", title: "Meeting completed — Maria Chen", body: "Capstone scope confirmed; flagged summer-internship interest.", actor: "Maria Reyes" },
    { id: "a3", ts: ago(3), type: "outreach", title: "Email replied — James O'Connor", body: "James confirmed Friday retention conversation at 11 AM.", actor: "Outreach engine" },
    { id: "a4", ts: ago(5), type: "system", title: "Risk score recomputed", body: "Nightly job updated risk for 312 students. 4 escalated to critical.", actor: "System" },
    { id: "a5", ts: ago(20), type: "outreach", title: "SMS bounce — Mira Holm", body: "Number on file is invalid; suggest checking with the registrar.", actor: "Outreach engine" },
    { id: "a6", ts: ago(28), type: "ai", title: "Document analyzed — academic plan", body: "Identified 2 missing prerequisites for Aisha Patel.", actor: "AI co-pilot" },
  ],
  recruiter: [
    { id: "r1", ts: ago(0.2), type: "ai", title: "AI re-scored 84 prospects", body: "8 prospects moved into the qualified bucket overnight.", actor: "AI co-pilot" },
    { id: "r2", ts: ago(2), type: "outreach", title: "Drip sequence launched", body: "Spring 2026 grad-program campaign sent to 412 prospects.", actor: "Recruiting team" },
    { id: "r3", ts: ago(4), type: "meeting", title: "Interview scheduled", body: "Daniel Kim, MBA program — Tuesday 2 PM virtual.", actor: "Daniel Park" },
    { id: "r4", ts: ago(12), type: "system", title: "CRM sync complete", body: "286 Slate records updated; 0 conflicts.", actor: "System" },
  ],
  faculty: [
    { id: "f1", ts: ago(0.5), type: "ai", title: "Quiz generated", body: "10-question assessment on photosynthesis (Bloom's Apply level) ready for review.", actor: "AI co-pilot" },
    { id: "f2", ts: ago(2), type: "system", title: "Insights flagged 3 students", body: "Cohort mastery for module 4 dropped to 64%; reteach loop suggested.", actor: "AI co-pilot" },
    { id: "f3", ts: ago(5), type: "meeting", title: "Office hours — 4 attendees", body: "Walked through this week's lab assignment.", actor: "You" },
    { id: "f4", ts: ago(18), type: "system", title: "Rubric saved", body: "Updated capstone rubric with revised research-quality criteria.", actor: "You" },
  ],
  it: [
    { id: "i1", ts: ago(0.3), type: "ticket", title: "AI-triaged 14 tickets", body: "Auto-categorized to: Network (6), Account (5), LMS (3).", actor: "AI co-pilot" },
    { id: "i2", ts: ago(1), type: "ticket", title: "P1 escalated", body: "Email gateway latency above SLA — root cause investigation underway.", actor: "On-call" },
    { id: "i3", ts: ago(3), type: "ai", title: "Script generated", body: "AD password-reset PowerShell drafted from ticket context.", actor: "AI co-pilot" },
    { id: "i4", ts: ago(9), type: "system", title: "KB updated", body: "VPN troubleshooting article revised; 2 broken links fixed.", actor: "Knowledge mgmt" },
  ],
  admin: [
    { id: "ad1", ts: ago(0.6), type: "policy", title: "Policy v3.2 awaiting sign-off", body: "Updates to the FERPA-aligned retention clause and citation requirement.", actor: "Compliance" },
    { id: "ad2", ts: ago(2), type: "system", title: "Bias-review queue: 2 items", body: "Two AI outputs flagged this week; both routed to human reviewers.", actor: "AI governance" },
    { id: "ad3", ts: ago(6), type: "system", title: "SAML certificate rotated", body: "Azure AD identity provider certificate renewed and tested.", actor: "Platform" },
    { id: "ad4", ts: ago(20), type: "ai", title: "Usage report generated", body: "April adoption +18% MoM; cost +9% — within budget.", actor: "Analytics" },
  ],
};
