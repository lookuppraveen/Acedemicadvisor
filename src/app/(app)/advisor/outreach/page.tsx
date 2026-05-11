"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Edit3,
  Filter,
  Mail,
  Megaphone,
  MessageSquare,
  Send,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { STUDENTS, type Student } from "@/lib/mocks/students";
import { streamMockResponse } from "@/lib/ai/mockStream";
import { cn } from "@/lib/utils";

type StepId = 0 | 1 | 2 | 3 | 4;
type Channel ="email" |"sms" |"both";
type Tone ="warm" |"formal" |"urgent";
type SegmentId ="at-risk" |"gpa-low" |"stale" |"single" |"custom";

const TONES: Record<Tone, { label: string; description: string; icon: string }> = {
  warm: { label: "Warm", description: "Friendly, low-pressure, future-looking", icon: "🌤" },
  formal: { label: "Formal", description: "Professional, neutral, FERPA-aware", icon: "📋" },
  urgent: { label: "Urgent", description: "Direct, action-oriented, deadline-aware", icon: "⏰" },
};

const SEGMENT_DEFS: Record<
  SegmentId,
  { label: string; description: string; filter: (s: Student) => boolean }
> = {"at-risk": {
    label: "All at-risk students",
    description: "Risk level is High or Critical",
    filter: (s) => s.riskLevel === "high" || s.riskLevel === "critical",
  }, "gpa-low": {
    label: "GPA below 2.5",
    description: "Students with GPA under 2.5",
    filter: (s) => s.gpa < 2.5,
  },
  stale: {
    label: "No contact in 14 days",
    description: "Last contact > 14 days ago",
    filter: (s) => s.lastContactDays > 14,
  },
  single: {
    label: "Specific student",
    description: "From a deep link",
    filter: () => false,
  },
  custom: {
    label: "Custom segment",
    description: "Build with risk + program filters",
    filter: () => true,
  },
};

const TONE_BODIES: Record<Tone, string> = {
  warm: `Hi {{firstName}},

Hope your week is going well. I wanted to check in — I noticed your recent module 4 quiz dipped a little below your usual mark, and I wanted to make sure that's not a stress signal we should look at together.

Could we hold a quick 15-minute call this Thursday or Friday? I have a couple of ideas that have helped students with a similar pattern, and I'd love to walk through them with you.

If neither works, just reply with two times that do.

Talking soon,
Maria`,
  formal: `Dear {{firstName}},

This is a routine mid-term check-in from the academic-advising office at Northstar University. Recent academic indicators in your {{program}} courseload — including module 4 assessment performance — suggest a brief conversation may be beneficial.

Please respond with two preferred times for a 15-minute virtual meeting this week. Per university policy, all advising conversations are confidential and FERPA-aligned.

Sincerely,
Maria Reyes
Academic Advisor — Northstar University`,
  urgent: `Hi {{firstName}},

Quick note — we need to connect this week. Your performance signals in {{program}} have changed enough in the last two weeks that I want to make sure we have a plan before midterm grades post.

Please pick a slot in the next 48 hours: https://advising.northstaru.edu/maria

If I don't hear back by Wednesday, I'll send a calendar invite. Time-sensitive but very recoverable.

— Maria`,
};

export default function OutreachWizardPage() {
  return (
    <Suspense fallback={null}>
      <OutreachWizardInner />
    </Suspense>
  );
}

function OutreachWizardInner() {
  const search = useSearchParams();
  const router = useRouter();
  const studentParam = search.get("student");

  const [step, setStep] = useState<StepId>(0);
  const [segment, setSegment] = useState<SegmentId>(
    studentParam ? "single" : "at-risk",
  );
  const [customRisk, setCustomRisk] = useState<string>("all");
  const [customProgram, setCustomProgram] = useState<string>("all");
  const [channel, setChannel] = useState<Channel>("email");
  const [tone, setTone] = useState<Tone>("warm");
  const [body, setBody] = useState<string>(TONE_BODIES.warm);
  const [generating, setGenerating] = useState(false);
  const [scheduleAt, setScheduleAt] = useState<"now" |"later">("now");
  const [datetime, setDatetime] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 1, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const abortRef = useRef<AbortController | null>(null);

  const audience = useMemo(() => {
    if (segment === "single" && studentParam) {
      return STUDENTS.filter((s) => s.id === studentParam);
    }
    if (segment === "custom") {
      return STUDENTS.filter((s) => {
        if (customRisk !== "all" && s.riskLevel !== customRisk) return false;
        if (customProgram !== "all" && s.program !== customProgram) return false;
        return true;
      });
    }
    return STUDENTS.filter(SEGMENT_DEFS[segment].filter);
  }, [segment, studentParam, customRisk, customProgram]);

  const handleGenerate = async () => {
    if (generating) return;
    setBody("");
    setGenerating(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    await streamMockResponse(
      TONE_BODIES[tone],
      (token) => setBody((b) => b + token),
      { signal: ctrl.signal, thinkingMs: 250 },
    );
    setGenerating(false);
  };

  const handleSend = () => {
    toast.success("Campaign launched", {
      description: `${audience.length} ${audience.length > 1 ? "students" : "student"} · ${channel === "both" ? "email + SMS" : channel}`,
    });
    setStep(4);
  };

  const previewStudent = audience[0] ?? STUDENTS[0];
  const previewBody = body
    .replaceAll("{{firstName}}", previewStudent.name.split("")[0])
    .replaceAll("{{program}}", previewStudent.program)
    .replaceAll("{{nextAction}}", previewStudent.nextAction);

  const totalSends =
    channel === "both" ? audience.length * 2 : audience.length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/advisor/students"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand-teal"
          >
            <ArrowLeft className="size-4" />
            Back to caseload
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            New outreach campaign
          </h1>
          <p className="text-sm text-muted-foreground">
            Audience → Channel → AI draft → Schedule. Edits at every step.
          </p>
        </div>
      </div>

      {/* Stepper */}
      <ol className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {["Audience", "Channel", "Message", "Schedule"].map((label, idx) => {
          const active = step === idx;
          const done = step > idx || step === 4;
          return (
            <li
              key={label}
              className={cn("flex items-center gap-3 rounded-xl border p-3 transition-all",
                active
                  ? "border-brand-teal bg-brand-teal/8"
                  : done
                    ? "border-brand-teal/30 bg-card"
                    : "border-border bg-card",
              )}
            >
              <span
                className={cn("grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold",
                  done
                    ? "bg-brand-teal text-white"
                    : active
                      ? "bg-brand-yellow text-brand-ink"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {done ? <CheckCircle2 className="size-4" /> : idx + 1}
              </span>
              <div className="flex flex-col">
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Step {idx + 1}
                </span>
                <span className="text-sm font-medium">{label}</span>
              </div>
            </li>
          );
        })}
      </ol>

      {step === 0 && (
        <Card className="flex flex-col gap-5 p-6">
          <header className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold">Choose your audience</h2>
            <p className="text-sm text-muted-foreground">
              Pick a saved segment, build a custom one, or work from a deep-linked student.
            </p>
          </header>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {(["at-risk", "gpa-low", "stale", "custom"] as SegmentId[]).map(
              (id) => {
                const def = SEGMENT_DEFS[id];
                const count =
                  id === "custom"
                    ? STUDENTS.length
                    : STUDENTS.filter(def.filter).length;
                const active = segment === id;
                return (
                  <button suppressHydrationWarning
                    key={id}
                    type="button"
                    onClick={() => setSegment(id)}
                    className={cn("flex items-start gap-3 rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5",
                      active
                        ? "border-brand-teal bg-brand-teal/8 ring-2 ring-brand-teal/15"
                        : "border-border bg-card hover:border-brand-teal/40",
                    )}
                  >
                    <span
                      className={cn("grid size-9 shrink-0 place-items-center rounded-lg",
                        active
                          ? "bg-brand-teal text-white"
                          : "bg-muted text-foreground",
                      )}
                    >
                      <Users className="size-4" strokeWidth={1.75} />
                    </span>
                    <div className="flex flex-1 flex-col gap-0.5">
                      <span className="text-sm font-semibold">{def.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {def.description}
                      </span>
                    </div>
                    <Badge variant="secondary" className="bg-muted">
                      {id === "single" ? 1 : count}
                    </Badge>
                  </button>
                );
              },
            )}
          </div>

          {segment === "single" && studentParam && (
            <div className="flex items-center gap-2 rounded-lg border border-brand-teal/30 bg-brand-teal/8 p-3 text-sm">
              <CheckCircle2 className="size-4 text-brand-teal" />
              Pre-selected: {STUDENTS.find((s) => s.id === studentParam)?.name}
            </div>
          )}

          {segment === "custom" && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label>Risk level</Label>
                <Select
                  value={customRisk}
                  onValueChange={(v) => setCustomRisk(v ?? "all")}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All risk levels</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Program</Label>
                <Select
                  value={customProgram}
                  onValueChange={(v) => setCustomProgram(v ?? "all")}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All programs</SelectItem>
                    {Array.from(new Set(STUDENTS.map((s) => s.program))).map(
                      (p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <Card className="flex items-center gap-4 bg-muted/40 p-4">
            <span className="grid size-10 place-items-center rounded-lg bg-brand-teal/12 text-brand-teal">
              <Filter className="size-4" />
            </span>
            <div className="flex flex-1 flex-col">
              <span className="text-sm font-medium">
                {audience.length}{""}
                {audience.length === 1 ? "student" : "students"} match this segment
              </span>
              <span className="text-xs text-muted-foreground">
                Preview: {audience.slice(0, 4).map((s) => s.name).join(", ")}
                {audience.length > 4 ? ` +${audience.length - 4} more` :""}
              </span>
            </div>
          </Card>
        </Card>
      )}

      {step === 1 && (
        <Card className="flex flex-col gap-5 p-6">
          <header className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold">Pick your channel(s)</h2>
            <p className="text-sm text-muted-foreground">
              Channel is rendered per recipient based on their consent and contact info.
            </p>
          </header>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {(["email", "sms", "both"] as Channel[]).map((c) => {
              const active = channel === c;
              return (
                <button suppressHydrationWarning
                  key={c}
                  type="button"
                  onClick={() => setChannel(c)}
                  className={cn("flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5",
                    active
                      ? "border-brand-teal bg-brand-teal/8 ring-2 ring-brand-teal/15"
                      : "border-border bg-card hover:border-brand-teal/40",
                  )}
                >
                  <span
                    className={cn("grid size-9 place-items-center rounded-lg",
                      active
                        ? "bg-brand-teal text-white"
                        : "bg-muted text-foreground",
                    )}
                  >
                    {c === "email" ? (
                      <Mail className="size-4" />
                    ) : c === "sms" ? (
                      <MessageSquare className="size-4" />
                    ) : (
                      <Megaphone className="size-4" />
                    )}
                  </span>
                  <span className="text-sm font-semibold capitalize">
                    {c === "both" ? "Email + SMS" : c}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {c === "email"
                      ? "Higher reply rate, longer reach window."
                      : c === "sms"
                        ? "Faster open rate; subject to consent."
                        : "Two-touch sequence with channel-specific copy."}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SmallCard label="Recipients" value={String(audience.length)} />
            <SmallCard label="Total sends" value={String(totalSends)} />
            <SmallCard
              label="Estimated reply rate"
              value={`${channel === "sms" ? "12%" : channel === "both" ? "18%" : "14%"}`}
            />
          </div>
        </Card>
      )}

      {step === 2 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr]">
          <Card className="flex flex-col gap-4 p-6">
            <header className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Compose with AI</h2>
                <p className="text-sm text-muted-foreground">
                  Pick a tone — the AI rewrites with the same intent.
                </p>
              </div>
              <Button variant="primary"
                onClick={handleGenerate}
                disabled={generating}
                className="gap-2"
              >
                <Sparkles className="size-4 text-brand-yellow" />
                {generating ? "Generating…" : "Regenerate"}
              </Button>
            </header>

            <div className="flex flex-col gap-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Tone
              </Label>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(TONES) as Tone[]).map((t) => {
                  const active = tone === t;
                  return (
                    <button suppressHydrationWarning
                      key={t}
                      type="button"
                      onClick={() => {
                        setTone(t);
                        setBody(TONE_BODIES[t]);
                      }}
                      className={cn("flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors",
                        active
                          ? "border-brand-teal bg-brand-teal/8 ring-2 ring-brand-teal/15"
                          : "border-border bg-card hover:border-brand-teal/40",
                      )}
                    >
                      <span className="text-base">{TONES[t].icon}</span>
                      <span className="text-sm font-semibold">
                        {TONES[t].label}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {TONES[t].description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Variables
                </Label>
                <span className="text-[11px] text-muted-foreground">
                  Click to insert at cursor
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["{{firstName}}", "{{program}}", "{{nextAction}}"].map((v) => (
                  <button suppressHydrationWarning
                    key={v}
                    type="button"
                    onClick={() => setBody((b) => `${b}${v}`)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-teal/30 bg-brand-teal/8 px-2.5 py-1 text-xs font-mono text-brand-teal hover:bg-brand-teal/15"
                  >
                    <Edit3 className="size-3" />
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={14}
              className="font-mono text-sm leading-relaxed"
            />
          </Card>

          <Card className="flex flex-col gap-3 p-6">
            <header className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold">Live preview</h3>
                <p className="text-xs text-muted-foreground">
                  Variables resolved with: {previewStudent.name}
                </p>
              </div>
              <Badge variant="secondary" className="bg-muted">
                {channel === "both" ? "Email" : channel.toUpperCase()}
              </Badge>
            </header>
            <div className="rounded-lg border border-border bg-card p-5">
              <div className="mb-3 flex flex-col gap-1 border-b border-border pb-3 text-xs">
                <div>
                  <span className="font-semibold">From:</span> Maria Reyes
                  &lt;maria.reyes@northstaru.edu&gt;
                </div>
                <div>
                  <span className="font-semibold">To:</span> {previewStudent.name}{""}
                  &lt;{previewStudent.email}&gt;
                </div>
                <div>
                  <span className="font-semibold">Subject:</span> Quick check-in,{""}
                  {previewStudent.name.split("")[0]}
                </div>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground">
                {previewBody}
              </pre>
            </div>
            <p className="text-[11px] text-muted-foreground">
              <Sparkles className="mr-1 inline size-3 text-brand-teal" />
              AI-drafted, human-reviewed. Citations in send log.
            </p>
          </Card>
        </div>
      )}

      {step === 3 && (
        <Card className="flex flex-col gap-5 p-6">
          <header>
            <h2 className="text-lg font-semibold">When should this go out?</h2>
            <p className="text-sm text-muted-foreground">
              We&rsquo;ll respect quiet hours and per-recipient time zones.
            </p>
          </header>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <button suppressHydrationWarning
              type="button"
              onClick={() => setScheduleAt("now")}
              className={cn("flex items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                scheduleAt === "now"
                  ? "border-brand-teal bg-brand-teal/8 ring-2 ring-brand-teal/15"
                  : "border-border bg-card hover:border-brand-teal/40",
              )}
            >
              <span className="grid size-9 place-items-center rounded-lg bg-brand-teal/12 text-brand-teal">
                <Send className="size-4" />
              </span>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">Send immediately</span>
                <span className="text-xs text-muted-foreground">
                  Within the next 5 minutes
                </span>
              </div>
            </button>
            <button suppressHydrationWarning
              type="button"
              onClick={() => setScheduleAt("later")}
              className={cn("flex items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                scheduleAt === "later"
                  ? "border-brand-teal bg-brand-teal/8 ring-2 ring-brand-teal/15"
                  : "border-border bg-card hover:border-brand-teal/40",
              )}
            >
              <span className="grid size-9 place-items-center rounded-lg bg-brand-yellow/30 text-brand-ink">
                <CalendarClock className="size-4" />
              </span>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">Schedule</span>
                <span className="text-xs text-muted-foreground">
                  Pick a date and time
                </span>
              </div>
            </button>
          </div>

          {scheduleAt === "later" && (
            <div className="flex max-w-sm flex-col gap-1.5">
              <Label htmlFor="dt">Send at</Label>
              <Input
                id="dt"
                type="datetime-local"
                value={datetime}
                onChange={(e) => setDatetime(e.target.value)}
                className="h-10"
              />
            </div>
          )}

          <Separator />

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <SmallCard label="Audience" value={`${audience.length} students`} />
            <SmallCard
              label="Channel"
              value={channel === "both" ? "Email + SMS" : channel.toUpperCase()}
            />
            <SmallCard label="Tone" value={TONES[tone].label} />
            <SmallCard
              label="Send"
              value={scheduleAt === "now" ? "Immediately" : datetime.replace("T", " ·")}
            />
          </div>
        </Card>
      )}

      {step === 4 && (
        <Card className="flex flex-col items-center gap-4 p-10 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-brand-teal/15 text-brand-teal">
            <CheckCircle2 className="size-7" />
          </span>
          <h2 className="text-2xl font-semibold tracking-tight">Campaign launched</h2>
          <p className="max-w-md text-sm text-muted-foreground">
            {audience.length} student{audience.length !== 1 ? "s" :""} will receive a{""}
            <span className="font-medium text-foreground">{TONES[tone].label.toLowerCase()}</span>{""}
            {channel === "both" ? "email + SMS sequence" : `${channel} message`}{""}
            {scheduleAt === "now" ? "in the next few minutes" : `at ${datetime.replace("T", " ·")}`}.
            You&rsquo;ll see deliveries and replies appear on the dashboard activity feed.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              variant="primary"
              onClick={() => router.push("/dashboard")}
              className="gap-2"
            >
              Open dashboard
              <ArrowRight className="size-4" />
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setStep(0);
                setSegment("at-risk");
              }}
            >
              Start another campaign
            </Button>
          </div>
        </Card>
      )}

      {step < 4 && (
        <footer className="flex items-center justify-between border-t border-border pt-5">
          <Button
            variant="ghost"
            disabled={step === 0}
            onClick={() => setStep((s) => (s > 0 ? ((s - 1) as StepId) : s))}
            className="gap-2"
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>

          {step < 3 ? (
            <Button
              variant="primary"
              onClick={() => setStep((s) => ((s + 1) as StepId))}
              disabled={step === 0 && audience.length === 0}
              className="gap-2"
            >
              Continue
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSend}
              className="gap-2 bg-brand-teal text-white hover:bg-brand-teal/90"
            >
              <Send className="size-4" />
              {scheduleAt === "now"
                ? "Send now"
                : `Schedule for ${datetime.split("T")[0]}`}
            </Button>
          )}
        </footer>
      )}
    </div>
  );
}

function SmallCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-border bg-card p-3">
      <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className="text-sm font-semibold tabular-nums">{value}</span>
    </div>
  );
}
