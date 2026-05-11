"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { useUIStore } from "@/lib/store/uiStore";
import { usePersona } from "@/lib/persona/PersonaProvider";

const SUGGESTIONS: Record<string, { title: string; body: string; cta: string; promptId: string }> = {
  advisor: {
    title: "12 at-risk students need outreach this week",
    body: "Drafts are pre-cited to the Spring 2026 retention playbook. Review and send in one click.",
    cta: "Draft outreach now",
    promptId: "draft",
  },
  recruiter: {
    title: "8 prospects just crossed the qualified threshold",
    body: "Open the pipeline to see lead-score breakdowns and AI-recommended next touches.",
    cta: "Open pipeline",
    promptId: "explain-score",
  },
  faculty: {
    title: "Module 4 mastery dipped to 64% across your cohorts",
    body: "AI suggests a reteach loop for three students with the largest gap to threshold.",
    cta: "See insights",
    promptId: "reteach",
  },
  it: {
    title: "1 P1 incident is breaching SLA",
    body: "AI has drafted triage notes and a candidate fix script. Review before dispatching.",
    cta: "Open ticket",
    promptId: "triage",
  },
  admin: {
    title: "Policy v3.2 is awaiting your sign-off",
    body: "Updates affect citation requirements and the FERPA-aligned retention clause.",
    cta: "Review policy",
    promptId: "policy-diff",
  },
};

export function AISuggestion() {
  const { persona } = usePersona();
  const setChatOpen = useUIStore((s) => s.setChatOpen);
  const s = SUGGESTIONS[persona.id];
  if (!s) return null;

  return (
    <button suppressHydrationWarning
      type="button"
      onClick={() => setChatOpen(true, s.title, s.promptId)}
      className="group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-brand-yellow/40 bg-brand-yellow/15 px-5 py-4 text-left transition-colors hover:bg-brand-yellow/25"
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1 bg-brand-yellow"
      />
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-ink text-brand-yellow shadow-sm">
        <Sparkles className="size-5" strokeWidth={1.75} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-brand-ink/70">
          AI suggestion
        </span>
        <span className="text-sm font-semibold text-brand-ink">
          {s.title}
        </span>
        <span className="text-xs text-brand-ink/75">{s.body}</span>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-brand-ink px-3 py-2 text-xs font-medium text-white transition-transform group-hover:translate-x-0.5">
        {s.cta}
        <ArrowRight className="size-3.5" />
      </span>
    </button>
  );
}
