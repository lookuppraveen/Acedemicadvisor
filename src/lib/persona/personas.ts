import type { Persona, PersonaId } from "./types";

export const PERSONAS: Record<PersonaId, Persona> = {
  advisor: {
    id: "advisor",
    label: "Academic Advisor",
    shortLabel: "Advisor",
    tagline: "Empower every student touchpoint",
    homePath: "/advisor/students",
    pillars: [
      {
        title: "AI-Powered Outreach",
        description: "Draft warm, personalized nudges in seconds.",
        icon: "Megaphone",
        variant: "primary",
      },
      {
        title: "Built-In Prompts",
        description: "Curated playbooks for risk, intent, and intervention.",
        icon: "Sparkles",
        variant: "primary",
      },
      {
        title: "Document Analysis",
        description: "Summarize transcripts, plans, and policies instantly.",
        icon: "FileText",
        variant: "secondary",
      },
      {
        title: "Embedded Advisor",
        description: "Chat with an AI co-pilot scoped to any student.",
        icon: "MessagesSquare",
        variant: "secondary",
      },
    ],
    nav: [
      { label: "Students", path: "/advisor/students", icon: "Users" },
      { label: "Outreach", path: "/advisor/outreach", icon: "Send" },
      { label: "Documents", path: "/advisor/documents", icon: "FileText" },
    ],
  },
  recruiter: {
    id: "recruiter",
    label: "Admissions / Recruiter",
    shortLabel: "Recruiter",
    tagline: "Move every prospect forward",
    homePath: "/recruiting/prospects",
    pillars: [
      {
        title: "Instant AI Answers",
        description: "Resolve program questions with cited sources.",
        icon: "Sparkles",
        variant: "primary",
      },
      {
        title: "Lead Scoring",
        description: "Rank prospects by fit and likelihood to enroll.",
        icon: "Gauge",
        variant: "primary",
      },
      {
        title: "Review Documents",
        description: "Triage transcripts and applications at scale.",
        icon: "FileSearch",
        variant: "secondary",
      },
      {
        title: "Outreach Support",
        description: "Multi-channel sequences with AI-drafted copy.",
        icon: "Megaphone",
        variant: "secondary",
      },
    ],
    nav: [
      { label: "Prospects", path: "/recruiting/prospects", icon: "UserPlus" },
      { label: "Campaigns", path: "/recruiting/campaigns", icon: "Send" },
      { label: "Knowledge", path: "/recruiting/knowledge", icon: "BookOpen" },
    ],
  },
  faculty: {
    id: "faculty",
    label: "Faculty",
    shortLabel: "Faculty",
    tagline: "Teach more, grade smarter",
    homePath: "/faculty/courses",
    pillars: [
      {
        title: "Content Builder",
        description: "Generate quizzes, rubrics, and lesson plans.",
        icon: "PenSquare",
        variant: "primary",
      },
      {
        title: "Assessment Assistance",
        description: "AI-graded drafts with rubric-aligned feedback.",
        icon: "ClipboardCheck",
        variant: "primary",
      },
      {
        title: "Student Insights",
        description: "Spot mastery gaps and at-risk learners.",
        icon: "BarChart3",
        variant: "secondary",
      },
      {
        title: "24/7 Tutor",
        description: "Always-on support for every learner.",
        icon: "GraduationCap",
        variant: "secondary",
      },
    ],
    nav: [
      { label: "Courses", path: "/faculty/courses", icon: "BookOpen" },
      { label: "Content Builder", path: "/faculty/content-builder", icon: "PenSquare" },
      { label: "Assessments", path: "/faculty/assessments", icon: "ClipboardCheck" },
      { label: "Insights", path: "/faculty/insights", icon: "BarChart3" },
    ],
  },
  it: {
    id: "it",
    label: "IT / Technical Support",
    shortLabel: "IT",
    tagline: "Resolve faster with AI co-pilots",
    homePath: "/it/tickets",
    pillars: [
      {
        title: "Unify Content",
        description: "One source of truth across runbooks and KBs.",
        icon: "Library",
        variant: "primary",
      },
      {
        title: "Troubleshoot Issues",
        description: "AI-suggested categories, priorities, and fixes.",
        icon: "Wrench",
        variant: "primary",
      },
      {
        title: "Develop Scripts",
        description: "Generate vetted PowerShell/Bash from intents.",
        icon: "Terminal",
        variant: "secondary",
      },
      {
        title: "Manage Knowledge",
        description: "Curate and version institutional how-tos.",
        icon: "BookOpen",
        variant: "secondary",
      },
    ],
    nav: [
      { label: "Tickets", path: "/it/tickets", icon: "Inbox" },
      { label: "Scripts", path: "/it/scripts", icon: "Terminal" },
      { label: "Knowledge", path: "/it/knowledge", icon: "BookOpen" },
    ],
  },
  admin: {
    id: "admin",
    label: "Administrator",
    shortLabel: "Admin",
    tagline: "Govern AI with confidence",
    homePath: "/admin/governance",
    pillars: [
      {
        title: "AI Governance",
        description: "Policies, audit trails, and bias review.",
        icon: "ShieldCheck",
        variant: "primary",
      },
      {
        title: "Usage Analytics",
        description: "Token spend, adoption, and ROI dashboards.",
        icon: "BarChart3",
        variant: "primary",
      },
      {
        title: "Integrations",
        description: "SIS, LMS, and CRM connector health.",
        icon: "Plug",
        variant: "secondary",
      },
      {
        title: "Training Hub",
        description: "Onboarding tracks and change-mgmt resources.",
        icon: "GraduationCap",
        variant: "secondary",
      },
    ],
    nav: [
      { label: "Governance", path: "/admin/governance", icon: "ShieldCheck" },
      { label: "Users", path: "/admin/users", icon: "Users" },
      { label: "Integrations", path: "/admin/integrations", icon: "Plug" },
      { label: "Training Hub", path: "/admin/training-hub", icon: "GraduationCap" },
    ],
  },
};

export const PERSONA_ORDER: PersonaId[] = [
  "advisor",
  "recruiter",
  "faculty",
  "it",
  "admin",
];
