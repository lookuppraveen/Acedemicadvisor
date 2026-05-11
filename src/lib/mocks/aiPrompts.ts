import type { PersonaId } from "@/lib/persona/types";

export interface BuiltInPrompt {
  id: string;
  label: string;
  prompt: string;
  icon: string;
}

export const BUILTIN_PROMPTS: Record<PersonaId, BuiltInPrompt[]> = {
  advisor: [
    { id: "draft", label: "Draft outreach email", prompt: "Draft a warm, personalized check-in email referencing recent academic signals and offering a 15-minute meeting.", icon: "Mail" },
    { id: "summarize", label: "Summarize transcript", prompt: "Summarize the most recent transcript and highlight any prerequisites or audit issues.", icon: "FileText" },
    { id: "interventions", label: "Suggest interventions", prompt: "Suggest three concrete intervention steps grounded in our retention playbook and cite the policy sections used.", icon: "Lightbulb" },
    { id: "talking-points", label: "Talking points", prompt: "Generate empathetic talking points for an upcoming 1:1, focused on the top three risk signals.", icon: "MessagesSquare" },
  ],
  recruiter: [
    { id: "explain-score", label: "Explain lead score", prompt: "Explain why this prospect's score is what it is, in plain language. Cite the top three factors.", icon: "Gauge" },
    { id: "first-touch", label: "First-touch email", prompt: "Draft a personalized first-touch email tied to the prospect's program interest and stated career goals.", icon: "Mail" },
    { id: "fit-summary", label: "Program-fit summary", prompt: "Summarize program fit for this prospect, citing two recent program facts from our knowledge base.", icon: "Sparkles" },
    { id: "next-step", label: "Best next step", prompt: "Recommend the single best next step in this prospect's journey and why.", icon: "Lightbulb" },
  ],
  faculty: [
    { id: "quiz", label: "Generate quiz", prompt: "Generate a 10-question quiz on the current module at Bloom's Apply level with answer keys and rubrics.", icon: "ClipboardCheck" },
    { id: "rubric", label: "Build rubric", prompt: "Build a 4-criteria, 4-level rubric aligned to the program learning outcomes.", icon: "ListChecks" },
    { id: "reteach", label: "Reteach plan", prompt: "Propose a reteach loop for the three students struggling on module 4.", icon: "Lightbulb" },
    { id: "feedback", label: "Student feedback", prompt: "Draft constructive, rubric-aligned feedback on this submission with two specific revision suggestions.", icon: "MessagesSquare" },
  ],
  it: [
    { id: "triage", label: "Triage this ticket", prompt: "Suggest a category, priority, and the most likely resolution path with KB citations.", icon: "Inbox" },
    { id: "fix-script", label: "Generate fix script", prompt: "Generate a vetted PowerShell script to address the issue described, with comments and a rollback section.", icon: "Terminal" },
    { id: "kb-link", label: "Find KB articles", prompt: "Find the top three most relevant knowledge-base articles and explain why each applies.", icon: "BookOpen" },
    { id: "user-reply", label: "Reply to user", prompt: "Draft a friendly, jargon-free reply to the requester explaining the next step.", icon: "Mail" },
  ],
  admin: [
    { id: "audit", label: "Summarize audit", prompt: "Summarize this week's AI usage audit log with anomalies highlighted.", icon: "ScrollText" },
    { id: "policy-diff", label: "Explain policy diff", prompt: "Explain what changed in this policy version and the impact on each persona.", icon: "GitCompare" },
    { id: "bias-review", label: "Review flagged output", prompt: "Walk through this flagged AI output, the policy clause it may violate, and a recommended decision.", icon: "ShieldCheck" },
    { id: "usage", label: "Highlight ROI", prompt: "Highlight the three most impactful AI use-cases this month and the time saved.", icon: "Sparkles" },
  ],
};
