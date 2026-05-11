"use client";

import { ArrowUpRight } from "lucide-react";
import { Icon } from "@/components/common/Icon";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/lib/store/uiStore";

export interface QuickAction {
  title: string;
  description: string;
  icon: string;
  variant: "primary" | "secondary";
  contextLabel?: string;
  promptId?: string;
}

export function AIQuickActionTile({ action }: { action: QuickAction }) {
  const setChatOpen = useUIStore((s) => s.setChatOpen);
  const isPrimary = action.variant === "primary";

  return (
    <button suppressHydrationWarning
      type="button"
      onClick={() =>
        setChatOpen(true, action.contextLabel ?? action.title, action.promptId)
      }
      className={cn(
        "group relative flex h-full flex-col gap-3 overflow-hidden rounded-2xl p-5 text-left ring-1 transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal",
        isPrimary
          ? "bg-brand-yellow text-brand-ink ring-black/5 hover:bg-brand-yellow/95"
          : "bg-card text-foreground ring-border hover:bg-muted",
      )}
    >
      <span
        className={cn(
          "grid size-10 place-items-center rounded-xl",
          isPrimary
            ? "bg-brand-ink text-brand-yellow"
            : "bg-muted text-foreground",
        )}
      >
        <Icon name={action.icon} className="size-5" />
      </span>
      <h3 className="text-base font-semibold leading-tight">{action.title}</h3>
      <p
        className={cn(
          "text-sm leading-relaxed",
          isPrimary ? "text-brand-ink/80" : "text-muted-foreground",
        )}
      >
        {action.description}
      </p>
      <ArrowUpRight
        className={cn(
          "absolute bottom-5 right-5 size-4 opacity-0 transition-opacity group-hover:opacity-100",
          isPrimary ? "text-brand-ink" : "text-muted-foreground",
        )}
      />
    </button>
  );
}
