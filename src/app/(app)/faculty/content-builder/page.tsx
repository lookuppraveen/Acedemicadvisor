"use client";

import { useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ClipboardCheck,
  Copy,
  Download,
  ExternalLink,
  ListChecks,
  PenSquare,
  Sparkles,
  Wand2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { COURSES } from "@/lib/mocks/courses";
import { streamMockResponse } from "@/lib/ai/mockStream";
import { cn } from "@/lib/utils";

type ArtifactKind ="quiz" |"rubric" |"lesson";

const KINDS: Record<ArtifactKind, { label: string; icon: typeof Wand2; description: string }> = {
  quiz: { label: "Quiz", icon: ClipboardCheck, description: "Auto-graded with answer key" },
  rubric: { label: "Rubric", icon: ListChecks, description: "Aligned to learning outcomes" },
  lesson: { label: "Lesson outline", icon: PenSquare, description: "Pacing + activities" },
};

const SAMPLE_PROMPTS: Record<ArtifactKind, string> = {
  quiz: "Generate a 10-question quiz on photosynthesis at Bloom's Apply level. Include MCQ, short-answer, and one diagram-interpretation item. Provide answer key and grading rubric.",
  rubric: "Build a 4-criteria, 4-level rubric for a senior-design capstone presentation. Criteria: research quality, technical depth, communication, peer engagement.",
  lesson: "Outline a 75-minute in-class lesson on photosynthesis with 3 activities: a 10-minute warm-up, a 35-minute lab, and a 20-minute discussion. Include pacing and materials.",
};

const ARTIFACTS: Record<ArtifactKind, string> = {
  quiz: `# Module 4 Quiz — Photosynthesis (Apply level)

**10 items · 18 min · auto-graded**

1. *(MCQ · 1 pt)* In a chloroplast, the **light-dependent** reactions occur primarily in which structure?
   - a) Stroma
   - b) Thylakoid membrane ✓
   - c) Inner mitochondrial membrane
   - d) Cytosol

2. *(MCQ · 1 pt)* Which molecule is the final electron acceptor in the light-independent reactions?
   - a) NADP⁺ ✓
   - b) FADH₂
   - c) O₂
   - d) Pyruvate

3. *(Short · 2 pts)* In two sentences, predict what happens to the Calvin cycle if a plant is moved into darkness for 48 hours.

4. *(Short · 2 pts)* Apply the Z-scheme to explain how energy flows from H₂O to NADPH.

5. *(MCQ · 1 pt)* If chlorophyll *b* were missing, which wavelength range would be **least** efficiently absorbed?

6. *(Diagram · 3 pts)* Identify all labeled components on the chloroplast diagram and indicate which compartment each reaction step takes place in.

7. *(Short · 1 pt)* Which factor would slow photosynthesis the most: dropping CO₂ from 400→300 ppm, or dropping light to 60% of saturation?

8. *(MCQ · 1 pt)* Photorespiration is most likely to increase under which conditions?

9. *(Short · 2 pts)* Sketch a graph of net O₂ output vs. light intensity for a C3 plant; label the compensation point.

10. *(Reflection · 1 pt)* In your own words, why does photosynthesis matter beyond plants?

---

**Rubric:** Conceptual application 60% · diagram interpretation 30% · reasoning quality 10%.`,
  rubric: `# Senior Design Capstone Rubric

| Criterion | Exemplary (4) | Proficient (3) | Developing (2) | Beginning (1) |
|---|---|---|---|---|
| **Research quality** | Synthesizes 5+ peer-reviewed sources; identifies a clear gap. | Uses 3–4 sources with some synthesis. | Uses 1–2 sources without synthesis. | Reliance on non-academic sources. |
| **Technical depth** | Demonstrates novel design and rigorous analysis. | Demonstrates correct, complete design. | Design is partial or analysis is incomplete. | Significant gaps in design or analysis. |
| **Communication** | Polished slides, confident delivery, anticipates Q&A. | Clear delivery, slides reinforce content. | Some clarity issues; slides text-heavy. | Difficult to follow. |
| **Peer engagement** | Drives team momentum; recognizable contributions. | Reliable contributor with clear role. | Inconsistent participation. | Minimal engagement. |

**Weighting:** Research 25% · Technical 35% · Communication 25% · Engagement 15%.`,
  lesson: `# Lesson outline — Photosynthesis (75 min)

## Objectives
Students will be able to:
- Trace energy flow through the Z-scheme
- Predict effects of changing light/CO₂ on Calvin cycle
- Interpret a chloroplast diagram

## Plan

**0–10 min · Warm-up**
- Quick poll: "What does the term 'energy currency' mean to a plant? "
- Reveal pre-quiz mastery heatmap; flag which sub-topics need attention.

**10–45 min · Lab**
- Three rotating stations:
  1. Pigment chromatography (chlorophyll a vs b, carotenoids)
  2. DPD assay simulation (electron-transport rate vs light)
  3. Computational Calvin-cycle simulator
- Materials: chromatography paper, simulators, lab notebooks

**45–65 min · Discussion**
- Pair-share: predict effects on net O₂ output if leaf temperature increases 10°C
- Two-way debate: "Does C4 metabolism beat C3 in 2050? "

**65–75 min · Wrap-up**
- 1-min paper: most important misconception you cleared up
- Preview module 5 (cellular respiration)

**Differentiation:** Students flagged at-risk in module 4 join the office-hours review session Thursday.`,
};

export default function ContentBuilderPage() {
  const [courseId, setCourseId] = useState<string>(COURSES[0].id);
  const [unit, setUnit] = useState<string>(COURSES[0].unitsCovered[3]);
  const [kind, setKind] = useState<ArtifactKind>("quiz");
  const [prompt, setPrompt] = useState<string>(SAMPLE_PROMPTS.quiz);
  const [output, setOutput] = useState<string>("");
  const [generating, setGenerating] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const course = COURSES.find((c) => c.id === courseId) ?? COURSES[0];

  const switchKind = (k: ArtifactKind) => {
    setKind(k);
    setPrompt(SAMPLE_PROMPTS[k]);
    setOutput("");
  };

  const handleGenerate = async () => {
    if (generating) return;
    setOutput("");
    setGenerating(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    await streamMockResponse(
      ARTIFACTS[kind],
      (token) => setOutput((prev) => prev + token),
      { signal: ctrl.signal, thinkingMs: 350 },
    );
    setGenerating(false);
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setGenerating(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    toast.success("Copied to clipboard");
  };

  const handlePushToLms = () => {
    toast.success("Pushed to Canvas (mock)", {
      description: `${course.code} · ${unit}`,
    });
  };

  const Icon = KINDS[kind].icon;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Content builder</h1>
          <p className="text-sm text-muted-foreground">
            Generate quizzes, rubrics, and lesson outlines aligned to your course.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr_1fr]">
        {/* Left: course picker */}
        <Card className="flex flex-col gap-4 self-start p-4">
          <div className="flex flex-col gap-1.5">
            <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Course
            </Label>
            <ul className="flex flex-col gap-1.5">
              {COURSES.map((c) => {
                const active = c.id === courseId;
                return (
                  <li key={c.id}>
                    <button suppressHydrationWarning
                      type="button"
                      onClick={() => {
                        setCourseId(c.id);
                        setUnit(c.unitsCovered[0]);
                      }}
                      className={cn("flex w-full items-start gap-2 rounded-lg border p-2 text-left transition-colors",
                        active
                          ? "border-brand-teal bg-brand-teal/8"
                          : "border-transparent hover:bg-muted",
                      )}
                    >
                      <div className="flex flex-1 flex-col gap-0.5">
                        <span className="text-xs font-semibold">
                          {c.code}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {c.title}
                        </span>
                      </div>
                      {active && <Check className="mt-1 size-3.5 text-brand-teal" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <Separator />

          <div className="flex flex-col gap-1.5">
            <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Unit
            </Label>
            <ul className="flex flex-col gap-1">
              {course.unitsCovered.map((u) => {
                const active = unit === u;
                return (
                  <li key={u}>
                    <button suppressHydrationWarning
                      type="button"
                      onClick={() => setUnit(u)}
                      className={cn("w-full rounded-md px-2.5 py-1.5 text-left text-xs transition-colors",
                        active
                          ? "bg-brand-yellow/30 font-medium text-brand-ink"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {u}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </Card>

        {/* Center: prompt */}
        <Card className="flex flex-col gap-4 p-5">
          <header className="flex flex-col gap-2">
            <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Artifact
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(KINDS) as ArtifactKind[]).map((k) => {
                const def = KINDS[k];
                const active = k === kind;
                const I = def.icon;
                return (
                  <button suppressHydrationWarning
                    key={k}
                    type="button"
                    onClick={() => switchKind(k)}
                    className={cn("flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors",
                      active
                        ? "border-brand-teal bg-brand-teal/8"
                        : "border-border bg-card hover:border-brand-teal/40",
                    )}
                  >
                    <span
                      className={cn("grid size-8 place-items-center rounded-lg",
                        active
                          ? "bg-brand-teal text-white"
                          : "bg-muted text-foreground",
                      )}
                    >
                      <I className="size-4" />
                    </span>
                    <span className="text-sm font-semibold">{def.label}</span>
                    <span className="text-[11px] text-muted-foreground">
                      {def.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </header>

          <div className="flex flex-col gap-1.5">
            <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Prompt
            </Label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={6}
              className="text-sm leading-relaxed"
            />
            <p className="text-[11px] text-muted-foreground">
              Context: <span className="font-medium text-foreground">{course.code}</span> ·{""}
              {unit}
            </p>
          </div>

          <Card className="flex items-start gap-3 bg-muted/40 p-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-md bg-brand-teal/12 text-brand-teal">
              <Sparkles className="size-3.5" />
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">
              The generator pulls the course outcomes, recent mastery data, and
              the program&rsquo;s Bloom&rsquo;s-taxonomy guide as context.
            </p>
          </Card>

          <div className="flex items-center gap-2">
            {generating ? (
              <Button
                onClick={handleStop}
                variant="outline"
                className="gap-2"
              >
                Stop
              </Button>
            ) : (
              <Button variant="primary"
                onClick={handleGenerate}
                className="gap-2"
              >
                <Wand2 className="size-4 text-brand-yellow" />
                {output ? "Regenerate" : "Generate"}
              </Button>
            )}
            {output && (
              <span className="text-[11px] text-muted-foreground">
                {output.length} characters generated
              </span>
            )}
          </div>
        </Card>

        {/* Right: preview */}
        <Card className="flex flex-col gap-3 self-start p-5">
          <header className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-brand-yellow/30 text-brand-ink">
                <Icon className="size-4" />
              </span>
              <div className="flex flex-col">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Preview
                </span>
                <span className="text-sm font-semibold">
                  {KINDS[kind].label} draft
                </span>
              </div>
            </div>
            <Badge
              variant="secondary"
              className={cn("gap-1.5",
                generating
                  ? "bg-brand-yellow/30 text-brand-ink"
                  : output
                    ? "bg-brand-teal/12 text-brand-teal"
                    : "bg-muted text-muted-foreground",
              )}
            >
              <span
                className={cn("size-1.5 rounded-full",
                  generating
                    ? "bg-brand-ink animate-pulse"
                    : output
                      ? "bg-brand-teal"
                      : "bg-muted-foreground/50",
                )}
              />
              {generating ? "streaming" : output ? "ready" : "empty"}
            </Badge>
          </header>

          {output ? (
            <div className="ai-md max-h-160 overflow-y-auto rounded-lg border border-border bg-card px-4 py-3 text-sm">
              <div dangerouslySetInnerHTML={{ __html: simpleMarkdown(output) }} />
              {generating && (
                <span className="ml-0.5 inline-block h-3.5 w-0.5 animate-pulse bg-brand-teal align-text-bottom" />
              )}
            </div>
          ) : (
            <EmptyPreview />
          )}

          {output && !generating && (
            <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="gap-1.5"
              >
                <Copy className="size-3.5" />
                Copy
              </Button>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => toast.success("Exported PDF (mock)")}
                >
                  <Download className="size-3.5" />
                  PDF
                </Button>
                <Button
                  size="sm"
                  onClick={handlePushToLms}
                  className="gap-1.5 bg-brand-teal text-white hover:bg-brand-teal/90"
                >
                  <ExternalLink className="size-3.5" />
                  Push to LMS
                  <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function EmptyPreview() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border bg-muted/40 px-6 py-12 text-center">
      <span className="grid size-10 place-items-center rounded-full bg-brand-yellow/30 text-brand-ink">
        <Sparkles className="size-4" />
      </span>
      <h4 className="text-sm font-semibold">Ready when you are.</h4>
      <p className="max-w-70 text-xs text-muted-foreground">
        Click Generate to draft your artifact. Edit the prompt to steer tone,
        difficulty, or pacing.
      </p>
    </div>
  );
}

// Tiny markdown → HTML for the preview (headings, bold, italics, lists, tables, paragraphs).
function simpleMarkdown(md: string): string {
  const escape = (s: string) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const lines = md.split("\n");
  let out ="";
  let inList = false;
  let inOrdered = false;
  let inTable = false;
  let tableHeaderDone = false;
  const closeList = () => {
    if (inList) {
      out +="</ul>";
      inList = false;
    }
    if (inOrdered) {
      out +="</ol>";
      inOrdered = false;
    }
  };
  const closeTable = () => {
    if (inTable) {
      out +="</tbody></table>";
      inTable = false;
      tableHeaderDone = false;
    }
  };
  for (const raw of lines) {
    const line = raw;
    const tableMatch = line.match(/^\s*\|(.+)\|\s*$/);
    if (tableMatch) {
      const cells = tableMatch[1].split("|").map((c) => escape(c.trim()));
      if (!inTable) {
        closeList();
        out += '<table class="ai-table"><thead><tr>';
        cells.forEach((c) => (out += `<th>${formatInline(c)}</th>`));
        out +="</tr></thead><tbody>";
        inTable = true;
        continue;
      }
      if (!tableHeaderDone && cells.every((c) => /^-+$/.test(c.replaceAll(":", "")))) {
        tableHeaderDone = true;
        continue;
      }
      out +="<tr>";
      cells.forEach((c) => (out += `<td>${formatInline(c)}</td>`));
      out +="</tr>";
      continue;
    } else if (inTable) closeTable();

    if (/^\s*$/.test(line)) {
      closeList();
      continue;
    }
    if (/^### /.test(line)) {
      closeList();
      out += `<h3>${formatInline(escape(line.replace(/^### /, "")))}</h3>`;
      continue;
    }
    if (/^## /.test(line)) {
      closeList();
      out += `<h2>${formatInline(escape(line.replace(/^## /, "")))}</h2>`;
      continue;
    }
    if (/^# /.test(line)) {
      closeList();
      out += `<h2>${formatInline(escape(line.replace(/^# /, "")))}</h2>`;
      continue;
    }
    const ordered = line.match(/^\s*(\d+)\. (.+)$/);
    if (ordered) {
      if (!inOrdered) {
        closeList();
        out +="<ol>";
        inOrdered = true;
      }
      out += `<li>${formatInline(escape(ordered[2]))}</li>`;
      continue;
    }
    if (/^\s*-\s/.test(line)) {
      if (!inList) {
        closeList();
        out +="<ul>";
        inList = true;
      }
      out += `<li>${formatInline(escape(line.replace(/^\s*-\s/, "")))}</li>`;
      continue;
    }
    closeList();
    out += `<p>${formatInline(escape(line))}</p>`;
  }
  closeList();
  closeTable();
  return out;
}

function formatInline(s: string) {
  return s
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}
