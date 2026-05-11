"use client";

import {
  ArrowRight,
  BookOpen,
  Download,
  ExternalLink,
  GraduationCap,
  MessageSquare,
  Play,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { LucideIcon } from "lucide-react";
import { TRAINING_RESOURCES, type TrainingResource } from "@/lib/mocks/admin";
import { cn } from "@/lib/utils";

const TYPE_META: Record<
  TrainingResource["type"],
  { label: string; icon: LucideIcon; tone: string }
> = {
  workshop: { label: "Workshop", icon: GraduationCap, tone: "bg-brand-teal/12 text-brand-teal" },
  video: { label: "Video", icon: Video, tone: "bg-fuchsia-500/10 text-fuchsia-700" },
  doc: { label: "Document", icon: BookOpen, tone: "bg-amber-500/10 text-amber-700" },
  forum: { label: "Forum", icon: MessageSquare, tone: "bg-blue-500/10 text-blue-700" },
};

export default function TrainingHubPage() {
  const grouped = TRAINING_RESOURCES.reduce(
    (acc, t) => {
      (acc[t.type] = acc[t.type] ?? []).push(t);
      return acc;
    },
    {} as Record<TrainingResource["type"], TrainingResource[]>,
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Training hub</h1>
          <p className="text-sm text-muted-foreground">
            Onboarding tracks, workshops, videos, and the AI playbook.
          </p>
        </div>
        <Button variant="primary" className="gap-2">
          <GraduationCap className="size-4 text-brand-yellow" />
          Start a track
        </Button>
      </header>

      {/* Hero card */}
      <Card className="brand-gradient relative flex flex-col gap-4 overflow-hidden p-6 text-white md:flex-row md:items-center md:gap-8 md:p-8">
        <div className="relative z-10 flex flex-1 flex-col gap-2">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white ring-1 ring-inset ring-white/15">
            <Sparkles className="size-3.5 text-brand-yellow" />
            Featured
          </span>
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
            AI Playbook for Higher Education Leadership
          </h2>
          <p className="max-w-xl text-sm text-white/80 md:text-base">
            The 24-page playbook this product is built on. Use it as the
            change-management north star for your rollout.
          </p>
          <div className="mt-1 flex flex-wrap gap-2">
            <Button className="gap-2 bg-brand-yellow text-brand-ink hover:bg-brand-yellow/90">
              <Download className="size-4" />
              Download PDF
            </Button>
            <Button
              variant="outline"
              className="gap-2 border-white/20 bg-white/10 text-white hover:bg-white/15"
            >
              Share with team
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </div>
        <div className="relative z-10 hidden grid-cols-2 gap-3 md:grid md:w-[320px]">
          <Stat title="Programs" value="6 personas" />
          <Stat title="Pillars / role" value="4" />
          <Stat title="Reading time" value="35 min" />
          <Stat title="Last updated" value="May 2026" />
        </div>
      </Card>

      {Object.entries(grouped).map(([type, list]) => {
        const meta = TYPE_META[type as TrainingResource["type"]];
        const Icon = meta.icon;
        return (
          <section key={type} className="flex flex-col gap-3">
            <header className="flex items-center gap-2">
              <span
                className={cn("grid size-7 place-items-center rounded-md",
                  meta.tone,
                )}
              >
                <Icon className="size-4" />
              </span>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                {meta.label}s
              </h2>
              <Badge variant="secondary" className="bg-muted text-muted-foreground">
                {list.length}
              </Badge>
            </header>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {list.map((r) => (
                <Card key={r.id} className="flex flex-col gap-3 p-5">
                  <header className="flex items-start gap-3">
                    <span
                      className={cn("grid size-9 shrink-0 place-items-center rounded-lg",
                        meta.tone,
                      )}
                    >
                      <Icon className="size-4" strokeWidth={1.75} />
                    </span>
                    <div className="flex flex-1 flex-col gap-0.5">
                      <span className="text-sm font-semibold leading-tight">
                        {r.title}
                      </span>
                      {r.duration && (
                        <span className="text-[11px] text-muted-foreground">
                          {r.duration}
                        </span>
                      )}
                    </div>
                  </header>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {r.description}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {r.audience.map((a) => (
                      <Badge
                        key={a}
                        variant="secondary"
                        className="bg-muted text-muted-foreground capitalize"
                      >
                        <Users className="size-3" />
                        {a}
                      </Badge>
                    ))}
                  </div>
                  <footer className="border-t border-border pt-3">
                    <Button variant="outline" size="sm" className="w-full gap-1.5">
                      {r.type === "video" ? (
                        <>
                          <Play className="size-3.5" />
                          Watch
                        </>
                      ) : r.type === "doc" ? (
                        <>
                          <Download className="size-3.5" />
                          Open
                        </>
                      ) : r.type === "forum" ? (
                        <>
                          <ExternalLink className="size-3.5" />
                          Visit forum
                        </>
                      ) : (
                        <>
                          <ArrowRight className="size-3.5" />
                          Enroll
                        </>
                      )}
                    </Button>
                  </footer>
                </Card>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Stat({ title, value }: { title: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg bg-white/10 p-3 ring-1 ring-inset ring-white/15">
      <span className="text-[11px] uppercase tracking-wider text-white/70">
        {title}
      </span>
      <span className="text-sm font-semibold text-white">{value}</span>
    </div>
  );
}
