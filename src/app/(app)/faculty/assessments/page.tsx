"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Edit3,
  FileText,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useUIStore } from "@/lib/store/uiStore";
import { cn } from "@/lib/utils";

interface Submission {
  id: string;
  studentName: string;
  initials: string;
  hue: number;
  course: string;
  assignment: string;
  submittedAt: string;
  preview: string;
  rubricScores: Record<string, { aiScore: number; humanScore?: number; rationale: string }>;
  status: "pending" | "in-review" | "approved";
}

const RUBRIC_CRITERIA = ["Research", "Technical", "Communication", "Engagement"] as const;

const SUBMISSIONS: Submission[] = [
  {
    id: "sub_1",
    studentName: "Maya Iyer",
    initials: "MI",
    hue: 200,
    course: "BIO 250",
    assignment: "Module 4 lab — Photosynthesis",
    submittedAt: "2 hours ago",
    preview:
      "I observed that the rate of photosynthesis increased linearly with light intensity until saturation around 600 µE, after which the rate plateaued — consistent with the literature on C3 plants. Adding bicarbonate raised the saturation point, suggesting CO₂ availability was a co-limiting factor in the unsupplemented samples…",
    rubricScores: {
      Research: { aiScore: 3, rationale: "Cites two peer-reviewed sources; could synthesize more across them." },
      Technical: { aiScore: 4, rationale: "Excellent experimental design; replicates and controls used appropriately." },
      Communication: { aiScore: 3, rationale: "Clear graphs; some figure captions are sparse." },
      Engagement: { aiScore: 3, rationale: "Solid contribution to lab partner discussion thread." },
    },
    status: "pending",
  },
  {
    id: "sub_2",
    studentName: "Arjun Patel",
    initials: "AP",
    hue: 30,
    course: "BIO 250",
    assignment: "Module 4 lab — Photosynthesis",
    submittedAt: "5 hours ago",
    preview:
      "This experiment measured oxygen production at varying light wavelengths. Blue (450 nm) and red (660 nm) produced the highest rates, consistent with chlorophyll absorption peaks. Green light at 530 nm produced minimal O₂…",
    rubricScores: {
      Research: { aiScore: 2, rationale: "Sources are textbook-only; suggest pulling at least one peer-reviewed study." },
      Technical: { aiScore: 3, rationale: "Reasonable setup; missing replicate explanation." },
      Communication: { aiScore: 2, rationale: "Rushed conclusions; recommend revising figure 3." },
      Engagement: { aiScore: 4, rationale: "Active collaboration on lab notebook." },
    },
    status: "pending",
  },
  {
    id: "sub_3",
    studentName: "Lin Zhang",
    initials: "LZ",
    hue: 280,
    course: "BIO 250",
    assignment: "Module 4 lab — Photosynthesis",
    submittedAt: "Yesterday",
    preview:
      "The Z-scheme is illustrated here with both photosystems and the cytochrome b6f complex. Net energy yield…",
    rubricScores: {
      Research: { aiScore: 4, rationale: "Synthesizes 5 sources, identifies a specific knowledge gap." },
      Technical: { aiScore: 4, rationale: "Quantitative analysis is rigorous; error bars included." },
      Communication: { aiScore: 4, rationale: "Polished write-up with clean figures." },
      Engagement: { aiScore: 3, rationale: "Helpful peer-reviews on two classmates' drafts." },
    },
    status: "in-review",
  },
];

export default function AssessmentsPage() {
  const setChatOpen = useUIStore((s) => s.setChatOpen);
  const [activeId, setActiveId] = useState(SUBMISSIONS[0].id);
  const [items, setItems] = useState(SUBMISSIONS);

  const active = items.find((s) => s.id === activeId) ?? items[0];

  const approve = () => {
    setItems((prev) =>
      prev.map((s) =>
        s.id === active.id ? { ...s, status: "approved" } : s,
      ),
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Assessments</h1>
        <p className="text-sm text-muted-foreground">
          AI drafts a rubric-aligned grade. You override and approve.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_1fr]">
        {/* Queue */}
        <Card className="flex flex-col gap-2 p-3">
          <header className="flex items-center justify-between gap-2 px-2 pt-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Queue · {items.filter((s) => s.status !== "approved").length}
            </h3>
            <Badge variant="secondary" className="bg-muted">
              BIO 250
            </Badge>
          </header>
          <ul className="flex flex-col gap-1">
            {items.map((s) => {
              const isActive = s.id === activeId;
              return (
                <li key={s.id}>
                  <button suppressHydrationWarning
                    type="button"
                    onClick={() => setActiveId(s.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors",
                      isActive
                        ? "border-brand-teal bg-brand-teal/8"
                        : "border-transparent hover:bg-muted",
                    )}
                  >
                    <span
                      className="grid size-9 shrink-0 place-items-center rounded-md text-xs font-semibold"
                      style={{
                        backgroundColor: `oklch(0.93 0.04 ${s.hue})`,
                        color: `oklch(0.32 0.06 ${s.hue})`,
                      }}
                    >
                      {s.initials}
                    </span>
                    <div className="flex flex-1 flex-col">
                      <span className="text-sm font-medium">{s.studentName}</span>
                      <span className="text-[11px] text-muted-foreground">
                        {s.assignment}
                      </span>
                      <span className="mt-1 text-[11px] text-muted-foreground/70">
                        {s.submittedAt}
                      </span>
                    </div>
                    {s.status === "approved" && (
                      <CheckCircle2 className="size-4 text-brand-teal" />
                    )}
                    {s.status === "in-review" && (
                      <Badge
                        variant="secondary"
                        className="bg-brand-yellow/30 text-brand-ink"
                      >
                        review
                      </Badge>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Detail */}
        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-4 p-5">
            <header className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className="grid size-12 shrink-0 place-items-center rounded-lg text-base font-semibold"
                  style={{
                    backgroundColor: `oklch(0.93 0.04 ${active.hue})`,
                    color: `oklch(0.32 0.06 ${active.hue})`,
                  }}
                >
                  {active.initials}
                </span>
                <div className="flex flex-col">
                  <span className="text-base font-semibold">
                    {active.studentName}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {active.course} · {active.assignment} · {active.submittedAt}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setChatOpen(true, `${active.studentName} · ${active.assignment}`, "feedback")
                  }
                  className="gap-1.5"
                >
                  <Sparkles className="size-3.5 text-brand-teal" />
                  Co-pilot
                </Button>
                <Button
                  size="sm"
                  onClick={approve}
                  disabled={active.status === "approved"}
                  className="gap-1.5 bg-brand-teal text-white hover:bg-brand-teal/90"
                >
                  {active.status === "approved" ? (
                    <>
                      <Check className="size-3.5" />
                      Approved
                    </>
                  ) : (
                    <>
                      Approve
                      <ArrowRight className="size-3.5" />
                    </>
                  )}
                </Button>
              </div>
            </header>

            <section className="rounded-lg border border-border bg-muted/30 p-4 text-sm leading-relaxed">
              <span className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <FileText className="size-3" />
                Submission preview
              </span>
              <p className="text-foreground/85">{active.preview}</p>
            </section>
          </Card>

          {/* Rubric */}
          <Card className="flex flex-col gap-4 p-5">
            <header className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold">Rubric (AI-graded)</h3>
                <p className="text-xs text-muted-foreground">
                  Override scores or rationale before approving.
                </p>
              </div>
              <Badge variant="secondary" className="bg-muted">
                4-criteria · 4-level
              </Badge>
            </header>

            <ol className="flex flex-col gap-3">
              {RUBRIC_CRITERIA.map((c) => {
                const score = active.rubricScores[c];
                return (
                  <li
                    key={c}
                    className="grid grid-cols-1 gap-3 rounded-lg border border-border p-3 sm:grid-cols-[120px_1fr_auto]"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold">{c}</span>
                      <span className="text-[11px] text-muted-foreground">
                        AI score
                      </span>
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4].map((n) => (
                          <button suppressHydrationWarning
                            key={n}
                            type="button"
                            className={cn(
                              "grid size-7 place-items-center rounded-md text-xs font-semibold transition-colors",
                              n === score.aiScore
                                ? "bg-brand-teal text-white"
                                : "bg-muted text-muted-foreground hover:bg-muted-foreground/10",
                            )}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        <Sparkles className="mr-1 inline size-3 text-brand-teal" />
                        {score.rationale}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 sm:flex-col sm:items-end">
                      <Button variant="ghost" size="icon-sm" aria-label={`Agree with AI score for ${c}`}>
                        <ThumbsUp className="size-3.5 text-muted-foreground" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label={`Disagree with AI score for ${c}`}>
                        <ThumbsDown className="size-3.5 text-muted-foreground" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label={`Edit ${c} score`}>
                        <Edit3 className="size-3.5 text-muted-foreground" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ol>

            <section className="flex flex-col gap-2 border-t border-border pt-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Personalized feedback (draft)
              </span>
              <Textarea
                rows={5}
                defaultValue={`${active.studentName.split(" ")[0]}, your experimental design shows strong control of variables and your analysis is on the right track. Two concrete next steps: (1) tighten your figure captions so they stand alone, and (2) extend your discussion section by tying your saturation result back to the chlorophyll-absorption peaks we covered in module 3. Overall a strong submission.`}
                className="text-sm leading-relaxed"
              />
              <div className="flex items-center justify-end gap-2">
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <Sparkles className="size-3.5 text-brand-teal" />
                  Regenerate
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5">
                  <Check className="size-3.5" />
                  Use draft
                </Button>
              </div>
            </section>
          </Card>
        </div>
      </div>
    </div>
  );
}
