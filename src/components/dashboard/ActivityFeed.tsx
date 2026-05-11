import {
  Bot,
  Calendar,
  Inbox,
  Megaphone,
  ScrollText,
  Settings2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { ActivityItem } from "@/lib/mocks/activity";

const ICONS: Record<ActivityItem["type"], LucideIcon> = {
  outreach: Megaphone,
  ai: Bot,
  system: Settings2,
  meeting: Calendar,
  ticket: Inbox,
  policy: ScrollText,
};

const TONE: Record<ActivityItem["type"], string> = {
  outreach: "bg-brand-yellow/30 text-brand-ink",
  ai: "bg-brand-teal/12 text-brand-teal",
  system: "bg-muted text-foreground",
  meeting: "bg-blue-500/10 text-blue-600",
  ticket: "bg-amber-500/10 text-amber-700",
  policy: "bg-fuchsia-500/10 text-fuchsia-600",
};

function timeAgo(iso: string): string {
  const now = Date.now();
  const ts = new Date(iso).getTime();
  const diffMin = Math.max(1, Math.round((now - ts) / 60_000));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffD = Math.round(diffHr / 24);
  return `${diffD}d ago`;
}

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  return (
    <Card className="flex flex-col overflow-hidden p-0">
      <header className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="flex flex-col">
          <h3 className="text-sm font-semibold">Recent activity</h3>
          <p className="text-xs text-muted-foreground">
            From you, your team, and AI co-pilots.
          </p>
        </div>
        <button suppressHydrationWarning
          type="button"
          className="text-xs font-medium text-brand-teal hover:underline"
        >
          View all
        </button>
      </header>
      <ol className="flex flex-col">
        {items.map((item) => {
          const Icon = ICONS[item.type];
          return (
            <li
              key={item.id}
              className="flex gap-3 border-b border-border/60 px-5 py-3.5 last:border-b-0"
            >
              <span
                className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg ${TONE[item.type]}`}
              >
                <Icon className="size-4" strokeWidth={1.75} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex items-baseline gap-2">
                  <span className="truncate text-sm font-medium">{item.title}</span>
                  <span className="ml-auto whitespace-nowrap text-[11px] text-muted-foreground">
                    {timeAgo(item.ts)}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
                <span className="text-[11px] text-muted-foreground/70">
                  {item.actor}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
