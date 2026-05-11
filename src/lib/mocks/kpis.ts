import type { PersonaId } from "@/lib/persona/types";

export interface Kpi {
  id: string;
  label: string;
  value: string;
  delta: number; // % vs prior period
  hint: string;
  icon: string;
  trend: number[];
  tone: "positive" | "warning" | "neutral";
}

export const KPIS: Record<PersonaId, Kpi[]> = {
  advisor: [
    { id: "atrisk", label: "At-risk students", value: "12", delta: -18, hint: "vs. last week", icon: "AlertTriangle", trend: [22, 19, 18, 16, 15, 14, 12], tone: "positive" },
    { id: "retention", label: "Retention rate", value: "92.4%", delta: 1.2, hint: "term-over-term", icon: "ShieldCheck", trend: [90, 90.5, 91, 91.4, 91.8, 92, 92.4], tone: "positive" },
    { id: "open", label: "Open outreach", value: "47", delta: 12, hint: "awaiting reply", icon: "Send", trend: [38, 41, 44, 45, 46, 46, 47], tone: "warning" },
    { id: "meetings", label: "Meetings this week", value: "9", delta: 0, hint: "3 today, 6 upcoming", icon: "CalendarCheck2", trend: [7, 8, 7, 8, 9, 9, 9], tone: "neutral" },
  ],
  recruiter: [
    { id: "leads", label: "Active prospects", value: "284", delta: 14, hint: "+34 this week", icon: "UserPlus", trend: [220, 235, 248, 256, 268, 276, 284], tone: "positive" },
    { id: "qualified", label: "Qualified leads", value: "61", delta: 9, hint: "AI-scored ≥ 75", icon: "Gauge", trend: [42, 47, 51, 55, 58, 60, 61], tone: "positive" },
    { id: "convert", label: "Conversion %", value: "24.6%", delta: 2.1, hint: "Inquiry → Application", icon: "TrendingUp", trend: [21, 22, 22.5, 23, 23.4, 24, 24.6], tone: "positive" },
    { id: "tasks", label: "Follow-ups due", value: "18", delta: -5, hint: "today", icon: "ClipboardList", trend: [25, 24, 22, 20, 19, 19, 18], tone: "neutral" },
  ],
  faculty: [
    { id: "courses", label: "Active courses", value: "4", delta: 0, hint: "spring 2026", icon: "BookOpen", trend: [4, 4, 4, 4, 4, 4, 4], tone: "neutral" },
    { id: "mastery", label: "Cohort mastery", value: "78%", delta: 3, hint: "module 4 average", icon: "BarChart3", trend: [70, 72, 73, 75, 76, 77, 78], tone: "positive" },
    { id: "atrisk", label: "Students at risk", value: "7", delta: -2, hint: "below mastery threshold", icon: "AlertTriangle", trend: [11, 10, 10, 9, 8, 8, 7], tone: "positive" },
    { id: "tickets", label: "Grading queue", value: "23", delta: 4, hint: "submissions awaiting review", icon: "ClipboardCheck", trend: [18, 19, 21, 22, 22, 23, 23], tone: "warning" },
  ],
  it: [
    { id: "open", label: "Open tickets", value: "38", delta: -7, hint: "vs. yesterday", icon: "Inbox", trend: [52, 49, 46, 44, 41, 39, 38], tone: "positive" },
    { id: "p1", label: "P1 incidents", value: "1", delta: 0, hint: "active", icon: "Siren", trend: [2, 1, 1, 1, 1, 1, 1], tone: "warning" },
    { id: "fcr", label: "First-contact %", value: "61%", delta: 4, hint: "AI-assisted", icon: "Sparkles", trend: [54, 56, 57, 58, 59, 60, 61], tone: "positive" },
    { id: "scripts", label: "Scripts run", value: "146", delta: 22, hint: "AI-generated this week", icon: "Terminal", trend: [110, 118, 124, 130, 136, 142, 146], tone: "positive" },
  ],
  admin: [
    { id: "adoption", label: "Active AI users", value: "412", delta: 18, hint: "30-day rolling", icon: "Users", trend: [320, 340, 360, 378, 392, 405, 412], tone: "positive" },
    { id: "tokens", label: "Tokens (M)", value: "21.4", delta: 9, hint: "this month", icon: "Activity", trend: [15, 16.5, 17.8, 18.6, 19.5, 20.4, 21.4], tone: "neutral" },
    { id: "cost", label: "AI cost", value: "$2,184", delta: -3, hint: "vs. budget", icon: "Wallet", trend: [2400, 2380, 2310, 2260, 2220, 2200, 2184], tone: "positive" },
    { id: "policy", label: "Policy reviews", value: "3", delta: 0, hint: "awaiting sign-off", icon: "ScrollText", trend: [3, 3, 3, 3, 3, 3, 3], tone: "warning" },
  ],
};
