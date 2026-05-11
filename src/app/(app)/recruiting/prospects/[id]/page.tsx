"use client";

import { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Globe2,
  Mail,
  MessageSquare,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LeadScoreRing } from "@/components/common/LeadScoreRing";
import { StudentAvatar } from "@/components/students/StudentAvatar";
import {
  findProspect,
  STAGE_LABELS,
  STAGE_ORDER,
  type ProspectStage,
} from "@/lib/mocks/prospects";
import { useUIStore } from "@/lib/store/uiStore";
import { cn } from "@/lib/utils";

const STAGE_TONE: Record<ProspectStage, string> = {
  inquiry: "bg-slate-500/10 text-slate-700 ring-slate-500/20",
  application: "bg-blue-500/10 text-blue-700 ring-blue-500/20",
  interview: "bg-brand-yellow/30 text-brand-ink ring-brand-yellow/40",
  admit: "bg-brand-teal/12 text-brand-teal ring-brand-teal/25",
  enroll: "bg-emerald-500/12 text-emerald-700 ring-emerald-500/25",
};

export default function ProspectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const prospect = findProspect(id);
  if (!prospect) notFound();
  const setChatOpen = useUIStore((s) => s.setChatOpen);

  const ctxLabel = `${prospect.name} · ${prospect.program}`;
  const stageIdx = STAGE_ORDER.indexOf(prospect.stage);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/recruiting/prospects"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand-teal"
      >
        <ArrowLeft className="size-4" />
        Back to pipeline
      </Link>

      {/* Header */}
      <Card className="flex flex-col gap-5 p-6 md:flex-row md:items-center md:gap-7">
        <StudentAvatar
          initials={prospect.initials}
          hue={prospect.avatarHue}
          size="xl"
        />
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              {prospect.name}
            </h1>
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
                STAGE_TONE[prospect.stage],
              )}
            >
              {STAGE_LABELS[prospect.stage]}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            {prospect.program} · {prospect.email}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Globe2 className="size-3.5" />
              {prospect.city}, {prospect.country}
            </span>
            <Separator orientation="vertical" className="h-3" />
            <span>Source: {prospect.source}</span>
            <Separator orientation="vertical" className="h-3" />
            <span>Last touch: {prospect.lastTouchDays}d ago</span>
          </div>
        </div>
        <div className="flex flex-col items-center gap-1">
          <LeadScoreRing score={prospect.leadScore} size="lg" />
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Lead score
          </span>
        </div>
        <div className="flex flex-wrap gap-2 md:flex-col md:items-stretch">
          <Button
            variant="primary"
            onClick={() => setChatOpen(true, ctxLabel, "first-touch")}
            className="gap-2"
          >
            <Mail className="size-4" />
            Draft outreach
          </Button>
          <Button
            variant="outline"
            onClick={() => setChatOpen(true, ctxLabel, "explain-score")}
            className="gap-2"
          >
            <Sparkles className="size-4 text-brand-teal" />
            Explain this score
          </Button>
        </div>
      </Card>

      {/* Funnel progress */}
      <Card className="flex flex-col gap-3 p-5">
        <header>
          <h3 className="text-sm font-semibold">Funnel progress</h3>
          <p className="text-xs text-muted-foreground">
            Drag from the pipeline view to advance stages.
          </p>
        </header>
        <ol className="flex flex-wrap items-center gap-2">
          {STAGE_ORDER.map((stage, i) => {
            const reached = i <= stageIdx;
            const current = i === stageIdx;
            return (
              <li key={stage} className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium",
                    current
                      ? "bg-brand-yellow text-brand-ink"
                      : reached
                        ? "bg-brand-teal/12 text-brand-teal"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {reached && <CheckCircle2 className="size-3.5" />}
                  {STAGE_LABELS[stage]}
                </div>
                {i < STAGE_ORDER.length - 1 && (
                  <ArrowRight className="size-3 text-muted-foreground/50" />
                )}
              </li>
            );
          })}
        </ol>
      </Card>

      {/* Body */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        {/* Score breakdown */}
        <Card className="flex flex-col gap-4 p-6">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold">Why this score?</h3>
              <p className="text-xs text-muted-foreground">
                Top-weighted factors from the lead-scoring model.
              </p>
            </div>
            <Badge variant="secondary" className="bg-muted">
              Model v2.1
            </Badge>
          </header>
          <ul className="flex flex-col gap-3">
            {prospect.factors.map((f, i) => {
              const positive = f.weight >= 0;
              const widthPct = Math.min(100, Math.abs(f.weight) * 200);
              return (
                <li key={i} className="flex items-start gap-3">
                  <span
                    className={cn(
                      "mt-1 grid size-7 shrink-0 place-items-center rounded-lg",
                      positive
                        ? "bg-brand-teal/12 text-brand-teal"
                        : "bg-destructive/10 text-destructive",
                    )}
                  >
                    {positive ? (
                      <TrendingUp className="size-3.5" />
                    ) : (
                      <TrendingDown className="size-3.5" />
                    )}
                  </span>
                  <div className="flex flex-1 flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium">{f.label}</span>
                      <span
                        className={cn(
                          "font-mono text-xs tabular-nums",
                          positive ? "text-brand-teal" : "text-destructive",
                        )}
                      >
                        {positive ? "+" : ""}
                        {(f.weight * 100).toFixed(0)}
                      </span>
                    </div>
                    <div
                      className={cn(
                        "h-1.5 overflow-hidden rounded-full",
                        positive
                          ? "bg-brand-teal/15"
                          : "bg-destructive/15",
                      )}
                    >
                      <div
                        className={cn(
                          "h-full rounded-full",
                          positive ? "bg-brand-teal" : "bg-destructive",
                        )}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="rounded-xl border border-brand-yellow/40 bg-brand-yellow/15 p-4">
            <p className="text-sm leading-relaxed text-brand-ink">
              <Sparkles className="mr-1 inline size-3.5 text-brand-ink" />
              <span className="font-semibold">AI summary:</span> {prospect.fitNotes}.
              Best next step: <span className="font-medium">{prospect.nextStep}</span>.
            </p>
          </div>
        </Card>

        {/* Side panel */}
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3 p-5">
            <header>
              <h3 className="text-sm font-semibold">Application</h3>
              <p className="text-xs text-muted-foreground">
                Materials submitted and pending.
              </p>
            </header>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Completeness</span>
                  <span className="font-mono tabular-nums">
                    {prospect.applicationCompleteness}%
                  </span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      prospect.applicationCompleteness >= 80
                        ? "bg-brand-teal"
                        : prospect.applicationCompleteness >= 50
                          ? "bg-brand-yellow"
                          : "bg-destructive/70",
                    )}
                    style={{ width: `${prospect.applicationCompleteness}%` }}
                  />
                </div>
              </div>
            </div>
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <header>
              <h3 className="text-sm font-semibold">Quick actions</h3>
            </header>
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                className="justify-start gap-2"
                onClick={() => setChatOpen(true, ctxLabel, "next-step")}
              >
                <Sparkles className="size-4 text-brand-teal" />
                Recommend best next step
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2"
                onClick={() => setChatOpen(true, ctxLabel, "fit-summary")}
              >
                <Sparkles className="size-4 text-brand-teal" />
                Generate program-fit summary
              </Button>
              <Button variant="outline" className="justify-start gap-2">
                <Calendar className="size-4" />
                Schedule fit-check call
              </Button>
              <Button variant="outline" className="justify-start gap-2">
                <MessageSquare className="size-4" />
                Send SMS reminder
              </Button>
            </div>
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <header>
              <h3 className="text-sm font-semibold">Last activity</h3>
            </header>
            <ul className="flex flex-col gap-2 text-xs text-muted-foreground">
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 size-3.5" />
                <span>
                  <span className="font-medium text-foreground">Webinar attendance</span>{" "}
                  · 4 days ago · 38 min watched
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 size-3.5" />
                <span>
                  <span className="font-medium text-foreground">Email open</span> ·
                  6 days ago · &ldquo;MS DS — what makes us different&rdquo;
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Globe2 className="mt-0.5 size-3.5" />
                <span>
                  <span className="font-medium text-foreground">Program page</span>{" "}
                  · 9 days ago · 6 min on faculty bios
                </span>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
