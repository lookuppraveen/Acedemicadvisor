"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { COURSES } from "@/lib/mocks/courses";
import {
  COHORT_STUDENTS,
  COHORT_ASSIGNMENTS,
  COHORT_MASTERY,
} from "@/lib/mocks/courses";
import { useUIStore } from "@/lib/store/uiStore";
import { cn } from "@/lib/utils";

function masteryColor(value: number) {
  if (value >= 90) return "bg-brand-teal";
  if (value >= 80) return "bg-brand-teal/75";
  if (value >= 70) return "bg-brand-yellow";
  if (value >= 60) return "bg-brand-yellow/70";
  if (value >= 50) return "bg-amber-500/60";
  return "bg-destructive/70";
}

export default function InsightsPage() {
  const setChatOpen = useUIStore((s) => s.setChatOpen);
  const [courseId, setCourseId] = useState(COURSES[0].id);
  const course = COURSES.find((c) => c.id === courseId) ?? COURSES[0];

  const assignmentAverages = useMemo(() => {
    return COHORT_ASSIGNMENTS.map((a) => {
      const scores = COHORT_MASTERY.filter((m) => m.assignmentId === a.id);
      const avg = Math.round(
        scores.reduce((sum, s) => sum + s.mastery, 0) / scores.length,
      );
      return { ...a, avg };
    });
  }, []);

  const studentAverages = useMemo(() => {
    return COHORT_STUDENTS.map((s) => {
      const scores = COHORT_MASTERY.filter((m) => m.studentId === s.id);
      const avg = Math.round(
        scores.reduce((sum, x) => sum + x.mastery, 0) / scores.length,
      );
      return { ...s, avg };
    }).sort((a, b) => a.avg - b.avg);
  }, []);

  const masteryByPair = useMemo(() => {
    const map = new Map<string, number>();
    COHORT_MASTERY.forEach((m) =>
      map.set(`${m.studentId}|${m.assignmentId}`, m.mastery),
    );
    return map;
  }, []);

  const avgMastery = Math.round(
    COHORT_MASTERY.reduce((s, m) => s + m.mastery, 0) / COHORT_MASTERY.length,
  );

  const atRiskStudents = studentAverages.filter((s) => s.avg < 65);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Cohort insights</h1>
          <p className="text-sm text-muted-foreground">
            Heatmap of mastery across students × assignments. Hover any cell for detail.
          </p>
        </div>
        <Select value={courseId} onValueChange={(v) => setCourseId(v ?? COURSES[0].id)}>
          <SelectTrigger className="h-10 w-65">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {COURSES.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.code} · {c.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="Cohort mastery" value={`${avgMastery}%`} hint={`${course.enrolled} students`} delta={3} />
        <Stat label="Module 4 mastery" value="64%" hint="↓ 14% vs module 3" delta={-14} alert />
        <Stat label="Students below threshold" value={String(atRiskStudents.length)} hint="< 65% average" delta={1} alert />
      </div>

      <Card className="flex items-start gap-4 border-brand-yellow/40 bg-brand-yellow/15 p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-ink text-brand-yellow">
          <Sparkles className="size-5" strokeWidth={1.75} />
        </span>
        <div className="flex flex-1 flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-ink/70">
            AI narrative
          </span>
          <p className="text-sm leading-relaxed text-brand-ink">
            <span className="font-semibold">Module 4 is the inflection point.</span>{""}
            {atRiskStudents.length} students dropped below the mastery threshold,
            with the steepest decline on the <span className="font-medium">Mod 4 lab</span>{""}
            and <span className="font-medium">Mid-term</span>. The shared signal is
            weak grounding in the underlying concept-map — a focused 30-minute reteach
            would likely recover most of these students.
          </p>
          <div className="mt-1 flex flex-wrap gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setChatOpen(true, "Module 4 reteach", "reteach")}
            >
              Draft reteach plan
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setChatOpen(true, "Module 4 quiz", "quiz")}
              className="gap-2"
            >
              <Sparkles className="size-3.5 text-brand-teal" />
              Generate practice quiz
            </Button>
          </div>
        </div>
      </Card>

      {/* Heatmap */}
      <Card className="flex flex-col gap-3 overflow-hidden p-5">
        <header className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">Mastery heatmap</h3>
            <p className="text-xs text-muted-foreground">
              Rows sorted by lowest average. Click a row to open the AI co-pilot scoped to that student.
            </p>
          </div>
          <Legend />
        </header>

        <div className="overflow-x-auto">
          <table className="min-w-160 border-separate border-spacing-y-0.5">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 w-44 bg-card px-2 py-1.5 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Student
                </th>
                {assignmentAverages.map((a) => (
                  <th
                    key={a.id}
                    className="px-1.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    <div className="flex flex-col items-center gap-0.5">
                      <span>{a.name}</span>
                      <span className="font-mono text-[10px] tabular-nums normal-case text-foreground">
                        avg {a.avg}
                      </span>
                    </div>
                  </th>
                ))}
                <th className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Avg
                </th>
              </tr>
            </thead>
            <tbody>
              {studentAverages.map((s) => (
                <tr
                  key={s.id}
                  className="cursor-pointer hover:bg-muted/40"
                  onClick={() =>
                    setChatOpen(true, `${s.name} · ${course.code}`, "feedback")
                  }
                >
                  <td className="sticky left-0 z-10 bg-card px-2 py-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="grid size-7 place-items-center rounded-md text-[10px] font-semibold"
                        style={{
                          backgroundColor: `oklch(0.93 0.04 ${s.hue})`,
                          color: `oklch(0.32 0.06 ${s.hue})`,
                        }}
                      >
                        {s.initials}
                      </span>
                      <span className="text-xs font-medium">{s.name}</span>
                    </div>
                  </td>
                  {COHORT_ASSIGNMENTS.map((a) => {
                    const v = masteryByPair.get(`${s.id}|${a.id}`) ?? 0;
                    return (
                      <td key={a.id} className="px-0.5 py-0.5">
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <div
                                className={cn("h-7 w-full min-w-9 cursor-default rounded-sm transition-opacity hover:opacity-80",
                                  masteryColor(v),
                                )}
                              />
                            }
                          />
                          <TooltipContent>
                            <div className="flex flex-col gap-0.5">
                              <span className="font-semibold">
                                {s.name} · {a.name}
                              </span>
                              <span>Mastery: {v}%</span>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </td>
                    );
                  })}
                  <td className="px-2 py-1">
                    <span
                      className={cn("rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums",
                        s.avg >= 80
                          ? "bg-brand-teal/12 text-brand-teal"
                          : s.avg >= 65
                            ? "bg-brand-yellow/30 text-brand-ink"
                            : "bg-destructive/10 text-destructive",
                      )}
                    >
                      {s.avg}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="flex flex-col gap-3 p-5">
        <header className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-destructive/10 text-destructive">
            <TriangleAlert className="size-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold">Below threshold ({atRiskStudents.length})</h3>
            <p className="text-xs text-muted-foreground">
              Cohort average under 65%. Pull into the next reteach loop.
            </p>
          </div>
        </header>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {atRiskStudents.map((s) => (
            <li
              key={s.id}
              className="flex items-center gap-3 rounded-lg border border-border bg-card p-3"
            >
              <span
                className="grid size-9 place-items-center rounded-md text-xs font-semibold"
                style={{
                  backgroundColor: `oklch(0.93 0.04 ${s.hue})`,
                  color: `oklch(0.32 0.06 ${s.hue})`,
                }}
              >
                {s.initials}
              </span>
              <div className="flex flex-1 flex-col">
                <span className="text-sm font-medium">{s.name}</span>
                <span className="text-[11px] text-muted-foreground">
                  Avg {s.avg}% · weakest in module 4
                </span>
              </div>
              <Badge
                variant="secondary"
                className="bg-destructive/10 text-destructive"
              >
                {s.avg}%
              </Badge>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Legend() {
  const stops = [
    { value: 95, label: "≥ 90" },
    { value: 82, label: "80" },
    { value: 75, label: "70" },
    { value: 62, label: "60" },
    { value: 50, label: "50" },
    { value: 40, label: "< 50" },
  ];
  return (
    <div className="flex items-center gap-2">
      <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
        Mastery
      </span>
      <div className="flex items-center gap-0.5">
        {stops.map((s) => (
          <div
            key={s.value}
            className="flex flex-col items-center gap-0.5"
            title={`${s.label}%`}
          >
            <span className={cn("h-3 w-5", masteryColor(s.value))} />
            <span className="text-[9px] text-muted-foreground">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  delta,
  alert,
}: {
  label: string;
  value: string;
  hint: string;
  delta: number;
  alert?: boolean;
}) {
  const goodDirection = alert ? delta < 0 : delta > 0;
  return (
    <Card className="flex flex-col gap-1.5 p-4">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-2xl font-semibold tabular-nums">{value}</span>
        <span
          className={cn("inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium",
            goodDirection
              ? "bg-brand-teal/10 text-brand-teal"
              : "bg-destructive/10 text-destructive",
          )}
        >
          {delta >= 0 ? (
            <ArrowUpRight className="size-3" />
          ) : (
            <ArrowDownRight className="size-3" />
          )}
          {Math.abs(delta)}%
        </span>
      </div>
      <span className="text-xs text-muted-foreground">{hint}</span>
    </Card>
  );
}
