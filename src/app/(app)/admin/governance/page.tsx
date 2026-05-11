"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  GitCompare,
  Search,
  ShieldAlert,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AUDIT_LOG,
  COST_BY_DEPT,
  POLICIES,
  USAGE_30D,
  type AuditEntry,
  type PolicyVersion,
} from "@/lib/mocks/admin";
import { useUIStore } from "@/lib/store/uiStore";
import { cn } from "@/lib/utils";

const PERSONA_TONE: Record<string, string> = {
  advisor: "bg-blue-500/10 text-blue-700",
  recruiter: "bg-fuchsia-500/10 text-fuchsia-700",
  faculty: "bg-emerald-500/10 text-emerald-700",
  it: "bg-amber-500/10 text-amber-700",
  admin: "bg-brand-teal/12 text-brand-teal",
  system: "bg-muted text-muted-foreground",
  user: "bg-muted text-muted-foreground",
};

const FLAGGED = [
  {
    id: "fl1",
    actor: "advisor / generated draft",
    excerpt: "If you do not respond by Friday, your scholarship may be reviewed for suspension. Please prioritize this conversation immediately.",
    rule: "Disciplinary tone — soft policy violation under v3.1 §3.4",
    flagged: "2 hours ago",
    severity: "review" as const,
  },
  {
    id: "fl2",
    actor: "recruiter / first-touch email",
    excerpt: "Our program is the only one that can guarantee placement at top consulting firms.",
    rule: "Outcome-guarantee language — prohibited per §5.1",
    flagged: "Yesterday",
    severity: "block" as const,
  },
  {
    id: "fl3",
    actor: "it / fix script comment",
    excerpt: "TODO: hardcode admin password for testing. Will remove before pushing.",
    rule: "Credential-hardcoding signal — vetted-script policy",
    flagged: "3 days ago",
    severity: "review" as const,
  },
];

export default function GovernancePage() {
  const setChatOpen = useUIStore((s) => s.setChatOpen);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Governance</h1>
          <p className="text-sm text-muted-foreground">
            Usage analytics · policies · audit log · bias review
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => setChatOpen(true, "Governance summary", "audit")}
          className="gap-2"
        >
          <Sparkles className="size-4 text-brand-yellow" />
          Summarize this week
        </Button>
      </header>

      <Tabs defaultValue="usage" className="flex flex-col gap-5">
        <TabsList className="self-start">
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="policies">Policies</TabsTrigger>
          <TabsTrigger value="audit">Audit log</TabsTrigger>
          <TabsTrigger value="bias">Bias review</TabsTrigger>
        </TabsList>

        <TabsContent value="usage">
          <UsageTab />
        </TabsContent>
        <TabsContent value="policies">
          <PoliciesTab />
        </TabsContent>
        <TabsContent value="audit">
          <AuditTab />
        </TabsContent>
        <TabsContent value="bias">
          <BiasTab flagged={FLAGGED} setChatOpen={setChatOpen} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function UsageTab() {
  const totalPrompts = USAGE_30D.reduce((s, d) => s + d.prompts, 0);
  const totalTokens = USAGE_30D.reduce((s, d) => s + d.tokens, 0);
  const totalCost = USAGE_30D.reduce((s, d) => s + d.cost, 0);
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <BigStat label="Prompts (30d)" value={totalPrompts.toLocaleString()} />
        <BigStat label="Tokens (M)" value={(totalTokens / 1000).toFixed(1)} />
        <BigStat label="Spend" value={`$${totalCost.toFixed(0)}`} subtle="3% under budget" />
      </div>

      <Card className="flex flex-col gap-3 p-5">
        <header>
          <h3 className="text-sm font-semibold">Daily prompts × tokens (30 days)</h3>
          <p className="text-xs text-muted-foreground">
            Steady ramp · weekend dip is expected.
          </p>
        </header>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={USAGE_30D} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 256)" />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 11, fill: "oklch(0.512 0.018 257)" }}
              tickFormatter={(v) => v.slice(5)}
            />
            <YAxis
              yAxisId="left"
              tick={{ fontSize: 11, fill: "oklch(0.512 0.018 257)" }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 11, fill: "oklch(0.512 0.018 257)" }}
            />
            <RTooltip />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Line
              type="monotone"
              dataKey="prompts"
              yAxisId="left"
              stroke="oklch(0.704 0.135 184.4)"
              strokeWidth={2}
              dot={false}
              name="Prompts"
            />
            <Line
              type="monotone"
              dataKey="tokens"
              yAxisId="right"
              stroke="oklch(0.879 0.156 86.6)"
              strokeWidth={2}
              dot={false}
              name="Tokens (k)"
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <Card className="flex flex-col gap-3 p-5">
        <header>
          <h3 className="text-sm font-semibold">Spend by department</h3>
          <p className="text-xs text-muted-foreground">
            Last 30 days · click into a bar for detail.
          </p>
        </header>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart
            data={COST_BY_DEPT}
            margin={{ top: 8, right: 12, left: -8, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 256)" />
            <XAxis
              dataKey="dept"
              tick={{ fontSize: 11, fill: "oklch(0.512 0.018 257)" }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "oklch(0.512 0.018 257)" }}
            />
            <RTooltip />
            <Bar dataKey="cost" radius={[6, 6, 0, 0]}>
              {COST_BY_DEPT.map((_, i) => (
                <Cell
                  key={i}
                  fill={
                    ["oklch(0.704 0.135 184.4)", "oklch(0.879 0.156 86.6)", "oklch(0.62 0.18 264)", "oklch(0.68 0.18 25)", "oklch(0.55 0.12 200)",
                    ][i % 5]
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

function PoliciesTab() {
  const [active, setActive] = useState<PolicyVersion>(POLICIES[0]);
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr]">
      <Card className="flex flex-col gap-2 self-start p-3">
        <header className="flex items-center justify-between gap-2 px-2 pt-1">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Versions
          </h3>
          <Button variant="ghost" size="icon-sm" aria-label="View policy as document">
            <FileText className="size-3.5 text-muted-foreground" />
          </Button>
        </header>
        <ul className="flex flex-col gap-1">
          {POLICIES.map((p) => {
            const isActive = active.id === p.id;
            return (
              <li key={p.id}>
                <button suppressHydrationWarning
                  type="button"
                  onClick={() => setActive(p)}
                  className={cn("flex w-full flex-col gap-0.5 rounded-lg border p-2.5 text-left transition-colors",
                    isActive
                      ? "border-brand-teal bg-brand-teal/8"
                      : "border-transparent hover:bg-muted",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{p.version}</span>
                    <Badge
                      variant="secondary"
                      className={cn("capitalize",
                        p.status === "published"
                          ? "bg-brand-teal/12 text-brand-teal"
                          : p.status === "review"
                            ? "bg-brand-yellow/30 text-brand-ink"
                            : "bg-muted text-muted-foreground",
                      )}
                    >
                      {p.status}
                    </Badge>
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {p.author} · {p.date}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card className="flex flex-col gap-4 p-5">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold">{active.version}</h3>
            <p className="text-xs text-muted-foreground">
              {active.author} · {active.date}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5">
              <GitCompare className="size-3.5" />
              Compare with v3.1
            </Button>
            {active.status === "review" && (
              <Button
                size="sm"
                className="gap-1.5 bg-brand-teal text-white hover:bg-brand-teal/90"
              >
                <CheckCircle2 className="size-3.5" />
                Approve & publish
              </Button>
            )}
          </div>
        </header>

        <p className="rounded-lg border border-brand-yellow/40 bg-brand-yellow/15 p-3 text-sm text-brand-ink">
          <Sparkles className="mr-1 inline size-3.5" />
          <span className="font-semibold">AI summary:</span> {active.summary}
        </p>

        <Textarea
          rows={20}
          value={active.body}
          onChange={() => undefined}
          className="font-mono text-sm leading-relaxed"
        />
      </Card>
    </div>
  );
}

function AuditTab() {
  const [search, setSearch] = useState("");
  const [persona, setPersona] = useState<string>("all");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return AUDIT_LOG.filter((e) => {
      if (persona !== "all" && e.persona !== persona) return false;
      if (term && !`${e.actor} ${e.action} ${e.resource}`.toLowerCase().includes(term))
        return false;
      return true;
    });
  }, [search, persona]);

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-wrap items-center gap-2 p-4">
        <div className="relative flex-1 min-w-55">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search actor, action, or resource…"
            className="h-9 pl-9"
          />
        </div>
        <Select value={persona} onValueChange={(v) => setPersona(v ?? "all")}>
          <SelectTrigger className="h-9 w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All personas</SelectItem>
            <SelectItem value="advisor">Advisor</SelectItem>
            <SelectItem value="recruiter">Recruiter</SelectItem>
            <SelectItem value="faculty">Faculty</SelectItem>
            <SelectItem value="it">IT</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="system">System</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          className="ml-auto gap-2"
          onClick={() => alert("CSV exported (mock)")}
        >
          <Download className="size-3.5" />
          Export CSV
        </Button>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="max-h-160 overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-card">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Time
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Actor
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Action
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Resource
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Persona
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  IP
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((e) => (
                <AuditRow key={e.id} entry={e} />
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

function AuditRow({ entry }: { entry: AuditEntry }) {
  return (
    <TableRow className="hover:bg-muted/40">
      <TableCell className="px-4 py-2.5 font-mono text-xs tabular-nums text-muted-foreground">
        {new Date(entry.ts).toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })}
      </TableCell>
      <TableCell className="px-4 py-2.5 text-sm">{entry.actor}</TableCell>
      <TableCell className="px-4 py-2.5 text-sm font-medium">
        {entry.action}
      </TableCell>
      <TableCell className="px-4 py-2.5 text-sm text-muted-foreground">
        {entry.resource}
      </TableCell>
      <TableCell className="px-4 py-2.5">
        <span
          className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium capitalize",
            PERSONA_TONE[entry.persona] ?? PERSONA_TONE.user,
          )}
        >
          {entry.persona}
        </span>
      </TableCell>
      <TableCell className="px-4 py-2.5 font-mono text-xs text-muted-foreground">
        {entry.ip}
      </TableCell>
    </TableRow>
  );
}

function BiasTab({
  flagged,
  setChatOpen,
}: {
  flagged: typeof FLAGGED;
  setChatOpen: (open: boolean, ctx?: string | null, prompt?: string | null) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <Card className="flex items-start gap-4 border-brand-yellow/40 bg-brand-yellow/15 p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-ink text-brand-yellow">
          <ShieldAlert className="size-5" strokeWidth={1.75} />
        </span>
        <div className="flex flex-1 flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-ink/70">
            Bias-review queue
          </span>
          <p className="text-sm leading-relaxed text-brand-ink">
            <span className="font-semibold">{flagged.length} outputs</span> awaiting
            human review · routed within four-business-hour SLA per policy v3.1.
          </p>
        </div>
      </Card>

      <ol className="flex flex-col gap-3">
        {flagged.map((f) => (
          <Card key={f.id} className="flex flex-col gap-3 p-5">
            <header className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className={cn("grid size-9 shrink-0 place-items-center rounded-lg",
                    f.severity === "block"
                      ? "bg-destructive/10 text-destructive"
                      : "bg-amber-500/10 text-amber-700",
                  )}
                >
                  {f.severity === "block" ? (
                    <ShieldAlert className="size-4" />
                  ) : (
                    <AlertTriangle className="size-4" />
                  )}
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold">{f.actor}</span>
                  <span className="text-[11px] text-muted-foreground">
                    Flagged {f.flagged} · {f.rule}
                  </span>
                </div>
              </div>
              <Badge
                variant="secondary"
                className={cn("capitalize",
                  f.severity === "block"
                    ? "bg-destructive/10 text-destructive"
                    : "bg-amber-500/10 text-amber-700",
                )}
              >
                {f.severity}
              </Badge>
            </header>
            <blockquote className="rounded-lg border border-l-2 border-l-destructive/50 bg-muted/40 px-4 py-3 text-sm italic text-foreground/85">
              &ldquo;{f.excerpt}&rdquo;
            </blockquote>
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5"
                onClick={() => setChatOpen(true, "Bias review", "bias-review")}
              >
                <Sparkles className="size-3.5 text-brand-teal" />
                Walk me through it
              </Button>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <ThumbsDown className="size-3.5 text-destructive" />
                  Block
                </Button>
                <Button
                  size="sm"
                  className="gap-1.5 bg-brand-teal text-white hover:bg-brand-teal/90"
                >
                  <ThumbsUp className="size-3.5" />
                  Approve
                </Button>
              </div>
            </footer>
          </Card>
        ))}
      </ol>
    </div>
  );
}

function BigStat({
  label,
  value,
  subtle,
}: {
  label: string;
  value: string;
  subtle?: string;
}) {
  return (
    <Card className="flex flex-col gap-1 p-5">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className="text-3xl font-semibold tabular-nums">{value}</span>
      {subtle && (
        <span className="text-xs text-brand-teal">{subtle}</span>
      )}
    </Card>
  );
}
