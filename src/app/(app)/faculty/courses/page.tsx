"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  PenSquare,
  Sparkles,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { COURSES } from "@/lib/mocks/courses";
import { useUIStore } from "@/lib/store/uiStore";
import { cn } from "@/lib/utils";

export default function CoursesPage() {
  const setChatOpen = useUIStore((s) => s.setChatOpen);
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your courses</h1>
          <p className="text-sm text-muted-foreground">
            Spring 2026 · {COURSES.length} active sections
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => setChatOpen(true, "Course planning", "quiz")}
          className="gap-2"
        >
          <Sparkles className="size-4 text-brand-yellow" />
          Plan a module with AI
        </Button>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {COURSES.map((c) => {
          const masteryTone =
            c.averageMastery >= 80
              ? "text-brand-teal"
              : c.averageMastery >= 70
                ? "text-amber-600"
                : "text-destructive";
          return (
            <Card key={c.id} className="flex flex-col gap-4 p-5">
              <header className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-teal/12 text-brand-teal">
                    <BookOpen className="size-5" strokeWidth={1.75} />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {c.code} · {c.term}
                    </span>
                    <h3 className="text-base font-semibold">{c.title}</h3>
                  </div>
                </div>
                <Badge variant="secondary" className="bg-muted">
                  {c.modules} modules
                </Badge>
              </header>

              <div className="grid grid-cols-3 gap-3">
                <Stat label="Enrolled" value={String(c.enrolled)} icon={<Users className="size-3.5" />} />
                <Stat
                  label="Mastery"
                  value={`${c.averageMastery}%`}
                  icon={<BarChart3 className="size-3.5" />}
                  valueClassName={masteryTone}
                />
                <Stat label="Modules done" value={`${Math.round((c.modules - 1))}/${c.modules}`} icon={<ClipboardCheck className="size-3.5" />} />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {c.unitsCovered.slice(0, 4).map((u) => (
                  <Badge
                    key={u}
                    variant="secondary"
                    className="bg-muted text-muted-foreground"
                  >
                    {u}
                  </Badge>
                ))}
                {c.unitsCovered.length > 4 && (
                  <Badge variant="secondary" className="bg-muted text-muted-foreground">
                    +{c.unitsCovered.length - 4} more
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex items-center gap-1">
                  <Button
                    render={<Link href="/faculty/content-builder" />}
                    nativeButton={false}
                    variant="ghost"
                    size="sm"
                    className="gap-1.5"
                  >
                    <PenSquare className="size-3.5" />
                    Content
                  </Button>
                  <Button
                    render={<Link href="/faculty/assessments" />}
                    nativeButton={false}
                    variant="ghost"
                    size="sm"
                    className="gap-1.5"
                  >
                    <ClipboardCheck className="size-3.5" />
                    Assess
                  </Button>
                  <Button
                    render={<Link href="/faculty/insights" />}
                    nativeButton={false}
                    variant="ghost"
                    size="sm"
                    className="gap-1.5"
                  >
                    <BarChart3 className="size-3.5" />
                    Insights
                  </Button>
                </div>
                <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
                  Open course
                  <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  icon,
  valueClassName,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  valueClassName?: string;
}) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg bg-muted/40 p-2.5">
      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </span>
      <span className={cn("text-base font-semibold tabular-nums", valueClassName)}>
        {value}
      </span>
    </div>
  );
}
