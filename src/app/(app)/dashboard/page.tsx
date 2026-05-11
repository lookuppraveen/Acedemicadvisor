"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KpiCard } from "@/components/common/KpiCard";
import {
  AIQuickActionTile,
  type QuickAction,
} from "@/components/common/AIQuickActionTile";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { AISuggestion } from "@/components/dashboard/AISuggestion";
import { usePersona } from "@/lib/persona/PersonaProvider";
import { KPIS } from "@/lib/mocks/kpis";
import { ACTIVITY } from "@/lib/mocks/activity";
import { BUILTIN_PROMPTS } from "@/lib/mocks/aiPrompts";

const PROMPT_BY_PILLAR: Record<string, Record<string, string>> = {
  advisor: {
    "AI-Powered Outreach": "draft",
    "Built-In Prompts": "interventions",
    "Document Analysis": "summarize",
    "Embedded Advisor": "talking-points",
  },
  recruiter: {
    "Instant AI Answers": "fit-summary",
    "Lead Scoring": "explain-score",
    "Review Documents": "fit-summary",
    "Outreach Support": "first-touch",
  },
  faculty: {
    "Content Builder": "quiz",
    "Assessment Assistance": "feedback",
    "Student Insights": "reteach",
    "24/7 Tutor": "feedback",
  },
  it: {
    "Unify Content": "kb-link",
    "Troubleshoot Issues": "triage",
    "Develop Scripts": "fix-script",
    "Manage Knowledge": "kb-link",
  },
  admin: {
    "AI Governance": "policy-diff",
    "Usage Analytics": "usage",
    Integrations: "audit",
    "Training Hub": "audit",
  },
};

export default function DashboardPage() {
  const { user, persona } = usePersona();
  const kpis = KPIS[persona.id];
  const activity = ACTIVITY[persona.id];
  const firstName = user.name.split(" ")[0];

  const promptCatalog = BUILTIN_PROMPTS[persona.id];
  const actions: QuickAction[] = persona.pillars.map((p) => {
    const promptId = PROMPT_BY_PILLAR[persona.id]?.[p.title];
    const promptDef = promptCatalog.find((q) => q.id === promptId);
    return {
      title: p.title,
      description: p.description,
      icon: p.icon,
      variant: p.variant,
      contextLabel: `${persona.shortLabel} · ${p.title}`,
      promptId: promptDef?.id,
    };
  });

  return (
    <div className="flex flex-col gap-7">
      {/* Greeting */}
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Good to see you, {firstName}.
            </h1>
            <p className="text-sm text-muted-foreground">
              Here&apos;s your {persona.label.toLowerCase()} workspace at a glance.
            </p>
          </div>
          <Button
            render={<Link href={persona.homePath} />}
            nativeButton={false}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            Jump to {persona.nav[0]?.label ?? "workspace"}
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </header>

      {/* AI Suggestion Banner */}
      <AISuggestion />

      {/* KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <KpiCard key={k.id} kpi={k} />
        ))}
      </section>

      {/* Body: 2-col layout */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[2fr_1fr]">
        {/* Quick Actions */}
        <div className="flex flex-col gap-4">
          <header className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-tight">
                {persona.shortLabel} quick actions
              </h2>
              <p className="text-xs text-muted-foreground">
                Click any tile to open the AI co-pilot pre-loaded with the right prompt.
              </p>
            </div>
          </header>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {actions.map((a) => (
              <AIQuickActionTile key={a.title} action={a} />
            ))}
          </div>
        </div>

        {/* Activity feed */}
        <div className="flex flex-col gap-4">
          <header>
            <h2 className="text-base font-semibold tracking-tight">Recent activity</h2>
            <p className="text-xs text-muted-foreground">
              Last 24 hours · scoped to your persona.
            </p>
          </header>
          <ActivityFeed items={activity} />
        </div>
      </section>
    </div>
  );
}
