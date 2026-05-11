"use client";

import {
  ArrowUpRight,
  Mail,
  MessageSquare,
  Megaphone,
  PauseCircle,
  PlayCircle,
  Plus,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkline } from "@/components/common/Sparkline";
import { useUIStore } from "@/lib/store/uiStore";
import { cn } from "@/lib/utils";

interface Campaign {
  id: string;
  name: string;
  audience: string;
  channel: "email" |"sms" |"both";
  status: "live" |"scheduled" |"paused" |"completed";
  sent: number;
  opens: number;
  replies: number;
  startedAt: string;
  trend: number[];
}

const CAMPAIGNS: Campaign[] = [
  { id: "c1", name: "Spring 2026 grad-program nurture", audience: "MS prospects · stage Inquiry+Application", channel: "email", status: "live", sent: 412, opens: 268, replies: 42, startedAt: "Started May 6", trend: [0, 14, 30, 52, 78, 96, 124, 158, 182, 214, 248, 268] },
  { id: "c2", name: "Open-house follow-up", audience: "Tour attendees · last 14 days", channel: "both", status: "live", sent: 84, opens: 71, replies: 22, startedAt: "Started May 8", trend: [0, 8, 18, 30, 42, 51, 58, 64, 67, 69, 70, 71] },
  { id: "c3", name: "Yield campaign — Admits", audience: "Admits not yet enrolled", channel: "email", status: "scheduled", sent: 0, opens: 0, replies: 0, startedAt: "Starts May 12", trend: [] },
  { id: "c4", name: "Re-engage stale leads", audience: "Inquiries inactive 21+ days", channel: "sms", status: "paused", sent: 56, opens: 22, replies: 4, startedAt: "Paused May 4", trend: [0, 4, 9, 13, 18, 20, 22, 22, 22, 22, 22, 22] },
  { id: "c5", name: "Application push — international", audience: "International applicants · stage Application", channel: "email", status: "completed", sent: 198, opens: 162, replies: 38, startedAt: "Completed Apr 22", trend: [0, 22, 48, 78, 102, 126, 142, 152, 158, 160, 161, 162] },
];

const STATUS_TONE: Record<Campaign["status"], string> = {
  live: "bg-brand-teal/12 text-brand-teal ring-brand-teal/25",
  scheduled: "bg-blue-500/10 text-blue-700 ring-blue-500/20",
  paused: "bg-amber-500/10 text-amber-700 ring-amber-500/20",
  completed: "bg-muted text-muted-foreground ring-border",
};

export default function CampaignsPage() {
  const setChatOpen = useUIStore((s) => s.setChatOpen);
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Campaigns</h1>
          <p className="text-sm text-muted-foreground">
            {CAMPAIGNS.length} campaigns · 750 sends in the last 14 days
          </p>
        </div>
        <Button variant="primary" className="gap-2">
          <Plus className="size-4" />
          New campaign
        </Button>
      </header>

      <Card className="flex items-start gap-4 border-brand-yellow/40 bg-brand-yellow/15 p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-ink text-brand-yellow">
          <Sparkles className="size-5" strokeWidth={1.75} />
        </span>
        <div className="flex-1">
          <p className="text-sm leading-relaxed text-brand-ink">
            <span className="font-semibold">AI insight:</span> the open rate on the
            grad-program nurture is up 14% since switching to the &quot;Warm&quot; tone.
            Two SMS variants underperform — consider rotating them out.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() =>
            setChatOpen(true, "Campaign performance", "fit-summary")
          }
        >
          See breakdown
        </Button>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {CAMPAIGNS.map((c) => {
          const openRate = c.sent ? Math.round((c.opens / c.sent) * 100) : 0;
          const replyRate = c.sent ? Math.round((c.replies / c.sent) * 100) : 0;
          return (
            <Card
              key={c.id}
              className="flex flex-col gap-4 p-5"
            >
              <header className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <h3 className="text-sm font-semibold">{c.name}</h3>
                  <p className="text-xs text-muted-foreground">{c.audience}</p>
                </div>
                <span
                  className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
                    STATUS_TONE[c.status],
                  )}
                >
                  {c.status}
                </span>
              </header>

              <div className="grid grid-cols-3 gap-3 text-center">
                <Stat label="Sent" value={c.sent.toLocaleString()} />
                <Stat label="Open rate" value={`${openRate}%`} positive={openRate > 30} />
                <Stat label="Reply rate" value={`${replyRate}%`} positive={replyRate > 8} />
              </div>

              {c.trend.length > 0 && (
                <Sparkline
                  data={c.trend}
                  className="h-12 w-full text-brand-teal"
                />
              )}

              <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  {c.channel === "email" ? (
                    <Mail className="size-3.5" />
                  ) : c.channel === "sms" ? (
                    <MessageSquare className="size-3.5" />
                  ) : (
                    <Megaphone className="size-3.5" />
                  )}
                  {c.channel === "both" ? "Email + SMS" : c.channel.toUpperCase()} · {c.startedAt}
                </span>
                <div className="flex items-center gap-1">
                  {c.status === "live" || c.status === "scheduled" ? (
                    <Button variant="ghost" size="icon-sm" aria-label={`Pause ${c.name}`}>
                      <PauseCircle className="size-4 text-muted-foreground" />
                    </Button>
                  ) : c.status === "paused" ? (
                    <Button variant="ghost" size="icon-sm" aria-label={`Resume ${c.name}`}>
                      <PlayCircle className="size-4 text-brand-teal" />
                    </Button>
                  ) : null}
                  <Button variant="ghost" size="icon-sm" aria-label={`Open ${c.name}`}>
                    <ArrowUpRight className="size-4 text-muted-foreground" />
                  </Button>
                </div>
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
  positive,
}: {
  label: string;
  value: string;
  positive?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg bg-muted/40 p-2.5">
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span
        className={cn("text-base font-semibold tabular-nums",
          positive ? "text-brand-teal" : "text-foreground",
        )}
      >
        {value}
      </span>
    </div>
  );
}
