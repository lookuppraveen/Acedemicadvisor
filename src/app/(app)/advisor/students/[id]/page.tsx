"use client";

import { use, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  LayoutGrid,
  LineChart,
  Mail,
  MessagesSquare,
  Minus,
  NotebookPen,
  Phone,
  Send,
  Sparkles,
  TrendingUp,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { findStudent } from "@/lib/mocks/students";
import { RiskBadge } from "@/components/common/RiskBadge";
import { StudentAvatar } from "@/components/students/StudentAvatar";
import { Sparkline } from "@/components/common/Sparkline";
import { useUIStore } from "@/lib/store/uiStore";
import { UploadDocumentDialog } from "@/components/documents/UploadDocumentDialog";
import { cn } from "@/lib/utils";

const STUDENT_TABS = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "academics", label: "Academics", icon: GraduationCap },
  { id: "engagement", label: "Engagement", icon: LineChart },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "notes", label: "Notes", icon: NotebookPen },
  { id: "outreach", label: "Outreach", icon: Send },
] as const;

export default function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const student = findStudent(id);
  if (!student) notFound();

  const setChatOpen = useUIStore((s) => s.setChatOpen);
  const ctxLabel = `${student.name} · ${student.sisId}`;
  const [uploadOpen, setUploadOpen] = useState(false);

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  const completionPct = Math.round(
    (student.creditsEarned / student.creditsRequired) * 100,
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Back nav */}
      <Link
        href="/advisor/students"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand-teal"
      >
        <ArrowLeft className="size-4" />
        Back to caseload
      </Link>

      {/* Header */}
      <Card className="flex flex-col gap-5 p-6 md:flex-row md:items-center md:gap-7">
        <StudentAvatar
          initials={student.initials}
          hue={student.avatarHue}
          size="xl"
          className="shrink-0"
        />

        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              {student.name}
            </h1>
            <span className="text-sm text-muted-foreground">
              {student.sisId} · Year {student.year}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span>{student.program}</span>
            <Separator orientation="vertical" className="h-3" />
            <span>Advisor: {student.advisor}</span>
            <Separator orientation="vertical" className="h-3" />
            <span>Expected: {new Date(student.expectedGrad).getFullYear()}</span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <RiskBadge level={student.riskLevel} />
            <Tooltip>
              <TooltipTrigger
                render={
                  <button suppressHydrationWarning
                    type="button"
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground hover:border-brand-teal/40 hover:text-foreground"
                  />
                }
              >
                Score {student.riskScore}/100
                <Sparkles className="size-3 text-brand-teal" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="font-semibold">Why this score?</p>
                <ul className="mt-1 list-disc pl-4">
                  {student.riskFactors.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </TooltipContent>
            </Tooltip>
            <Badge variant="secondary" className="bg-muted text-muted-foreground">
              GPA {student.gpa.toFixed(2)}
            </Badge>
            <Badge variant="secondary" className="bg-muted text-muted-foreground">
              {completionPct}% complete
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 md:flex-col md:items-stretch">
          <Button
            variant="primary"
            onClick={() => setChatOpen(true, ctxLabel, "draft")}
            className="gap-2"
          >
            <Sparkles className="size-4 text-brand-yellow" />
            Open AI assistant
          </Button>
          <Button
            render={<Link href={`/advisor/outreach?student=${student.id}`} />}
            nativeButton={false}
            variant="outline"
            className="gap-2"
          >
            <Send className="size-4" />
            Draft outreach
          </Button>
        </div>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="flex flex-col gap-6">
        <TabsList className="flex h-auto w-full gap-1 overflow-x-auto rounded-2xl border border-border bg-card p-1.5 shadow-sm lg:w-fit lg:gap-1.5">
          {STUDENT_TABS.map((t) => {
            const Icon = t.icon;
            return (
              <TabsTrigger
                key={t.id}
                value={t.id}
                className="group/student-tab shrink-0 gap-2 rounded-xl px-3.5 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground data-active:bg-brand-teal data-active:text-white data-active:shadow-sm data-active:hover:bg-brand-teal sm:px-4"
              >
                <Icon
                  className="size-4 transition-transform group-data-active/student-tab:scale-110"
                  strokeWidth={1.75}
                />
                <span>{t.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard
              label="GPA"
              value={student.gpa.toFixed(2)}
              hint={student.gpa >= 3 ? "Above program avg." : "Below threshold"}
              icon={<TrendingUp className="size-4" />}
              tone={student.gpa >= 3 ? "positive" : "warning"}
            />
            <StatCard
              label="Attendance"
              value={`${student.attendance}%`}
              hint="last 30 days"
              icon={<CalendarDays className="size-4" />}
              tone={student.attendance >= 85 ? "positive" : student.attendance >= 70 ? "neutral" : "warning"}
            />
            <StatCard
              label="Completion"
              value={`${student.completionRate}%`}
              hint="assignments on time"
              icon={<CheckCircle2 className="size-4" />}
              tone={student.completionRate >= 80 ? "positive" : "warning"}
            />
            <StatCard
              label="Last contact"
              value={
                student.lastContactDays === 0
                  ? "Today"
                  : `${student.lastContactDays}d ago`
              }
              hint={`${student.meetingsThisTerm} meetings this term`}
              icon={<Clock className="size-4" />}
              tone={student.lastContactDays <= 7 ? "positive" : "warning"}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <Card className="flex flex-col gap-3 p-5 lg:col-span-2">
              <header className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">Engagement trend</h3>
                  <p className="text-xs text-muted-foreground">
                    Combined LMS, attendance, and outreach signals.
                  </p>
                </div>
                <Badge variant="secondary" className="bg-brand-teal/10 text-brand-teal">
                  Updated {formatDate(student.engagement[0]?.ts ?? new Date().toISOString())}
                </Badge>
              </header>
              <Sparkline
                data={[42, 48, 53, 49, 56, 61, 58, 63, 60, 64, 70, 100 - student.riskScore]}
                className="h-20 w-full text-brand-teal"
              />
              <ul className="mt-1 grid grid-cols-1 gap-1 text-xs text-muted-foreground sm:grid-cols-2">
                {student.engagement.slice(0, 4).map((e, i) => (
                  <li key={i} className="flex items-baseline gap-2">
                    <span className="size-1.5 rounded-full bg-brand-teal" />
                    <span className="font-medium text-foreground/80">{e.channel}</span>
                    <span className="truncate">{e.summary}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="flex flex-col gap-3 p-5">
              <header>
                <h3 className="text-sm font-semibold">Risk factors</h3>
                <p className="text-xs text-muted-foreground">
                  Why the AI scored this student {student.riskScore}/100.
                </p>
              </header>
              <ul className="flex flex-col gap-2">
                {student.riskFactors.map((factor) => (
                  <li
                    key={factor}
                    className="flex items-start gap-2 text-sm leading-relaxed"
                  >
                    <span className="mt-1 size-1.5 shrink-0 rounded-full bg-brand-yellow" />
                    <span>{factor}</span>
                  </li>
                ))}
              </ul>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setChatOpen(true, ctxLabel, "interventions")}
                className="mt-2 w-full gap-2"
              >
                <Sparkles className="size-3.5 text-brand-teal" />
                Suggest interventions
              </Button>
            </Card>
          </div>

          <Card className="flex items-start gap-4 border-brand-yellow/40 bg-brand-yellow/15 p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-ink text-brand-yellow">
              <Sparkles className="size-5" strokeWidth={1.75} />
            </span>
            <div className="flex flex-1 flex-col gap-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-ink/70">
                AI summary
              </span>
              <p className="text-sm leading-relaxed text-brand-ink">
                {student.name.split(" ")[0]} is{" "}
                <span className="font-semibold">
                  {student.riskLevel === "low"
                    ? "tracking well — momentum is consistent across LMS, attendance, and outreach signals."
                    : student.riskLevel === "medium"
                      ? "showing early signs of disengagement; the next 14 days are an inflection point."
                      : "in a recoverable risk zone — early intervention has historically lifted similar profiles back on track."}
                </span>{" "}
                Suggested next step:{" "}
                <span className="font-medium">{student.nextAction}.</span>
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setChatOpen(true, ctxLabel, "talking-points")}
            >
              Generate talking points
            </Button>
          </Card>
        </TabsContent>

        {/* Academics */}
        <TabsContent value="academics" className="flex flex-col gap-5">
          <Card className="overflow-hidden p-0">
            <header className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold">Current term courses</h3>
                <p className="text-xs text-muted-foreground">
                  Mastery is the weighted average of submitted work in each course.
                </p>
              </div>
              <Badge variant="secondary" className="bg-muted text-muted-foreground">
                {student.creditsEarned} / {student.creditsRequired} credits
              </Badge>
            </header>
            <div className="divide-y divide-border">
              {student.courses.map((c) => (
                <div
                  key={c.code}
                  className="grid grid-cols-1 items-center gap-3 px-5 py-3 md:grid-cols-[1.4fr_1fr_120px_140px_60px]"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">{c.code}</span>
                    <span className="text-xs text-muted-foreground">{c.title}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{c.instructor}</span>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          c.mastery >= 75
                            ? "bg-brand-teal"
                            : c.mastery >= 60
                              ? "bg-brand-yellow"
                              : "bg-destructive/80",
                        )}
                        style={{ width: `${c.mastery}%` }}
                      />
                    </div>
                    <span className="w-10 text-right font-mono text-xs tabular-nums text-muted-foreground">
                      {c.mastery}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    {c.trend === "up" ? (
                      <ArrowUpRight className="size-3.5 text-brand-teal" />
                    ) : c.trend === "down" ? (
                      <ArrowDownRight className="size-3.5 text-destructive" />
                    ) : (
                      <Minus className="size-3.5" />
                    )}
                    {c.trend === "up" ? "Improving" : c.trend === "down" ? "Declining" : "Stable"}
                  </span>
                  <Badge
                    variant="secondary"
                    className={cn(
                      "justify-center font-semibold",
                      c.grade.startsWith("A")
                        ? "bg-brand-teal/12 text-brand-teal"
                        : c.grade.startsWith("B")
                          ? "bg-blue-500/10 text-blue-700"
                          : c.grade.startsWith("C")
                            ? "bg-brand-yellow/30 text-brand-ink"
                            : "bg-destructive/10 text-destructive",
                    )}
                  >
                    {c.grade}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* Engagement */}
        <TabsContent value="engagement" className="flex flex-col gap-3">
          <Card className="p-5">
            <header className="flex flex-col gap-1 pb-4">
              <h3 className="text-sm font-semibold">Engagement timeline</h3>
              <p className="text-xs text-muted-foreground">
                Most recent first · LMS, attendance, email, and meeting events combined.
              </p>
            </header>
            <ol className="relative ml-2 flex flex-col gap-4 border-l border-border pl-5">
              {student.engagement.map((e, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[26px] top-1.5 grid size-3 place-items-center rounded-full bg-card ring-2 ring-brand-teal" />
                  <div className="flex flex-col">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-medium">{e.channel}</span>
                      <span className="text-[11px] text-muted-foreground">
                        {formatDate(e.ts)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{e.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </TabsContent>

        {/* Documents */}
        <TabsContent value="documents" className="flex flex-col gap-3">
          <Card className="overflow-hidden p-0">
            <header className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold">Documents</h3>
                <p className="text-xs text-muted-foreground">
                  AI summaries are available on demand.
                </p>
              </div>
              <Button
                size="sm"
                variant="primary"
                onClick={() => setUploadOpen(true)}
                className="gap-2"
              >
                <Upload className="size-3.5" />
                Upload
              </Button>
            </header>
            <ul className="divide-y divide-border">
              {student.documents.map((doc) => (
                <li
                  key={doc.id}
                  className="flex items-center gap-4 px-5 py-3"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-foreground">
                    <FileText className="size-4" />
                  </span>
                  <div className="flex flex-1 flex-col">
                    <span className="text-sm font-medium">{doc.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {doc.type} · {doc.size} · added {doc.addedAt}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setChatOpen(true, `${ctxLabel} · ${doc.name}`, "summarize")
                    }
                    className="gap-1.5"
                  >
                    <Sparkles className="size-3.5 text-brand-teal" />
                    Summarize
                  </Button>
                </li>
              ))}
            </ul>
          </Card>
        </TabsContent>

        {/* Notes */}
        <TabsContent value="notes" className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3 p-5">
            <header>
              <h3 className="text-sm font-semibold">Add a note</h3>
              <p className="text-xs text-muted-foreground">
                Notes are private to advisors and visible in audit logs.
              </p>
            </header>
            <Textarea
              placeholder="Capture key takeaways, follow-ups, or sensitive context…"
              rows={3}
              className="text-sm"
            />
            <div className="flex items-center justify-between gap-2">
              <Button
                size="sm"
                variant="outline"
                className="gap-2"
                onClick={() => setChatOpen(true, ctxLabel, "summarize")}
              >
                <Sparkles className="size-3.5 text-brand-teal" />
                Draft from last meeting
              </Button>
              <Button variant="primary" size="sm">
                Save note
              </Button>
            </div>
          </Card>

          <ol className="flex flex-col gap-3">
            {student.notes.map((n) => (
              <Card key={n.id} className="flex flex-col gap-2 p-5">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold">{n.author}</span>
                  <span className="text-[11px] text-muted-foreground">
                    {formatDate(n.ts)}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-foreground/90">
                  {n.body}
                </p>
              </Card>
            ))}
          </ol>
        </TabsContent>

        {/* Outreach */}
        <TabsContent value="outreach" className="flex flex-col gap-3">
          <Card className="overflow-hidden p-0">
            <header className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold">Outreach history</h3>
                <p className="text-xs text-muted-foreground">
                  All channels · open/reply rates feed the AI&apos;s tone calibration.
                </p>
              </div>
              <Button
                variant="primary"
                render={<Link href={`/advisor/outreach?student=${student.id}`} />}
                nativeButton={false}
                size="sm"
                className="gap-2"
              >
                <Send className="size-3.5" />
                New outreach
              </Button>
            </header>
            <ul className="divide-y divide-border">
              {student.outreachHistory.map((o) => (
                <li
                  key={o.id}
                  className="flex items-start gap-3 px-5 py-3.5"
                >
                  <span
                    className={cn(
                      "mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg",
                      o.channel === "email"
                        ? "bg-brand-teal/12 text-brand-teal"
                        : o.channel === "sms"
                          ? "bg-brand-yellow/30 text-brand-ink"
                          : "bg-muted text-foreground",
                    )}
                  >
                    {o.channel === "email" ? (
                      <Mail className="size-4" />
                    ) : o.channel === "sms" ? (
                      <MessagesSquare className="size-4" />
                    ) : (
                      <Phone className="size-4" />
                    )}
                  </span>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-medium">{o.subject}</span>
                      <span className="ml-auto text-[11px] text-muted-foreground">
                        {formatDate(o.sent)}
                      </span>
                    </div>
                    {o.preview && (
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {o.preview}
                      </p>
                    )}
                  </div>
                  <Badge
                    variant="secondary"
                    className={cn(
                      "shrink-0",
                      o.status === "replied"
                        ? "bg-brand-teal/12 text-brand-teal"
                        : o.status === "opened"
                          ? "bg-blue-500/10 text-blue-700"
                          : o.status === "bounced"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-muted text-muted-foreground",
                    )}
                  >
                    {o.status}
                  </Badge>
                </li>
              ))}
            </ul>
          </Card>
        </TabsContent>
      </Tabs>

      <UploadDocumentDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        studentName={student.name}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
  tone: "positive" | "neutral" | "warning";
}) {
  return (
    <Card className="flex flex-col gap-1.5 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span
          className={cn(
            "grid size-7 place-items-center rounded-lg",
            tone === "positive"
              ? "bg-brand-teal/12 text-brand-teal"
              : tone === "warning"
                ? "bg-amber-500/10 text-amber-700"
                : "bg-muted text-foreground",
          )}
        >
          {icon}
        </span>
      </div>
      <span className="text-2xl font-semibold tabular-nums">{value}</span>
      <span className="text-xs text-muted-foreground">{hint}</span>
    </Card>
  );
}
