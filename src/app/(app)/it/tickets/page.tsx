"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Clock,
  Filter,
  Inbox,
  Search,
  Siren,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  TICKETS,
  type Ticket,
  type TicketPriority,
  type TicketStatus,
} from "@/lib/mocks/tickets";
import { useUIStore } from "@/lib/store/uiStore";
import { cn } from "@/lib/utils";

const PRIORITY_TONE: Record<TicketPriority, string> = {
  P1: "bg-destructive/10 text-destructive ring-destructive/20",
  P2: "bg-amber-500/10 text-amber-700 ring-amber-500/20",
  P3: "bg-blue-500/10 text-blue-700 ring-blue-500/20",
  P4: "bg-muted text-muted-foreground ring-border",
};

const STATUS_TONE: Record<TicketStatus, string> = {
  open: "bg-brand-yellow/30 text-brand-ink ring-brand-yellow/40",
  investigating: "bg-blue-500/10 text-blue-700 ring-blue-500/20",
  waiting: "bg-muted text-muted-foreground ring-border",
  resolved: "bg-brand-teal/12 text-brand-teal ring-brand-teal/25",
};

export default function TicketsPage() {
  const setChatOpen = useUIStore((s) => s.setChatOpen);
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState<"all" | TicketPriority>("all");
  const [status, setStatus] = useState<"all" | TicketStatus>("all");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return TICKETS.filter((t) => {
      if (priority !== "all" && t.priority !== priority) return false;
      if (status !== "all" && t.status !== status) return false;
      if (term && !`${t.subject} ${t.requester} ${t.body}`.toLowerCase().includes(term))
        return false;
      return true;
    }).sort((a, b) => a.remainingHours - b.remainingHours);
  }, [search, priority, status]);

  const p1Count = TICKETS.filter((t) => t.priority === "P1" && t.status !== "resolved").length;
  const breachingCount = TICKETS.filter((t) => t.remainingHours < 0).length;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Ticket queue</h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length} tickets · sorted by SLA remaining
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => setChatOpen(true, "Ticket queue triage", "triage")}
          className="gap-2"
        >
          <Sparkles className="size-4 text-brand-yellow" />
          Bulk-triage with AI
        </Button>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={<Inbox className="size-4" />}
          label="Open"
          value={String(TICKETS.filter((t) => t.status !== "resolved").length)}
          tone="neutral"
        />
        <SummaryCard
          icon={<Siren className="size-4" />}
          label="P1 active"
          value={String(p1Count)}
          tone={p1Count > 0 ? "alert" : "good"}
        />
        <SummaryCard
          icon={<AlertTriangle className="size-4" />}
          label="Breaching SLA"
          value={String(breachingCount)}
          tone={breachingCount > 0 ? "alert" : "good"}
        />
      </div>

      <Card className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-55">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tickets, requester, body…"
              className="h-9 pl-9"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Filter className="size-3" />
            Priority
          </span>
          {(["all", "P1", "P2", "P3", "P4"] as const).map((p) => (
            <button suppressHydrationWarning
              key={p}
              type="button"
              onClick={() => setPriority(p)}
              className={cn("rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                priority === p
                  ? "border-brand-teal bg-brand-teal/10 text-brand-teal"
                  : "border-border bg-card text-muted-foreground hover:border-brand-teal/40",
              )}
            >
              {p === "all" ? "All" : p}
            </button>
          ))}
          <span className="ml-2 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Status
          </span>
          {(["all", "open", "investigating", "waiting", "resolved"] as const).map(
            (s) => (
              <button suppressHydrationWarning
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={cn("rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
                  status === s
                    ? "border-brand-teal bg-brand-teal/10 text-brand-teal"
                    : "border-border bg-card text-muted-foreground hover:border-brand-teal/40",
                )}
              >
                {s === "all" ? "All" : s}
              </button>
            ),
          )}
        </div>
      </Card>

      <ol className="flex flex-col gap-3">
        {filtered.map((t) => (
          <TicketRow key={t.id} ticket={t} />
        ))}
      </ol>
    </div>
  );
}

function TicketRow({ ticket }: { ticket: Ticket }) {
  const breaching = ticket.remainingHours < 0;
  return (
    <Link href={`/it/tickets/${ticket.id}`}>
      <Card
        className={cn("flex flex-col gap-3 p-4 transition-shadow hover:shadow-md",
          breaching && ticket.status !== "resolved" && "border-destructive/30",
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-[11px] font-mono tabular-nums text-muted-foreground">
                {ticket.id}
              </span>
              <span className="text-base font-semibold">{ticket.subject}</span>
            </div>
            <span className="text-xs text-muted-foreground">
              {ticket.requester} · {ticket.requesterEmail}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
                PRIORITY_TONE[ticket.priority],
              )}
            >
              {ticket.priority}
            </span>
            <span
              className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset",
                STATUS_TONE[ticket.status],
              )}
            >
              {ticket.status}
            </span>
            <Badge variant="secondary" className="bg-muted text-muted-foreground">
              {ticket.category}
            </Badge>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-lg bg-muted/40 p-3 text-sm">
          <Sparkles className="mt-0.5 size-3.5 shrink-0 text-brand-teal" />
          <div className="flex flex-1 flex-col gap-0.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              AI suggestion · {(ticket.ai.confidence * 100).toFixed(0)}% confidence
            </span>
            <p className="line-clamp-1 text-sm text-foreground/85">{ticket.ai.resolution}</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border pt-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3" />
            SLA{""}
            <span
              className={cn("font-mono tabular-nums",
                breaching && ticket.status !== "resolved" && "text-destructive font-semibold",
              )}
            >
              {ticket.remainingHours <= 0
                ? `${Math.abs(ticket.remainingHours).toFixed(1)}h overdue`
                : `${ticket.remainingHours.toFixed(1)}h left`}
            </span>
          </span>
          <span>
            Submitted{""}
            {new Date(ticket.createdAt).toLocaleString("en-US", {
              hour: "numeric",
              minute: "2-digit",
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
      </Card>
    </Link>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: "good" |"neutral" |"alert";
}) {
  return (
    <Card className="flex items-center gap-3 p-4">
      <span
        className={cn("grid size-10 place-items-center rounded-lg",
          tone === "good"
            ? "bg-brand-teal/12 text-brand-teal"
            : tone === "alert"
              ? "bg-destructive/10 text-destructive"
              : "bg-muted text-foreground",
        )}
      >
        {icon}
      </span>
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-2xl font-semibold tabular-nums">{value}</span>
      </div>
    </Card>
  );
}
