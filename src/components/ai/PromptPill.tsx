"use client";

import { Icon } from "@/components/common/Icon";
import { cn } from "@/lib/utils";

export function PromptPill({
  label,
  icon,
  onClick,
  disabled,
  active,
}: {
  label: string;
  icon: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <button suppressHydrationWarning
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-50",
        active
          ? "border-brand-teal/30 bg-brand-teal/10 text-brand-teal"
          : "border-border bg-card text-foreground hover:border-brand-teal/40 hover:bg-brand-teal/8 hover:text-brand-teal",
      )}
    >
      <Icon name={icon} className="size-3.5" />
      {label}
    </button>
  );
}
