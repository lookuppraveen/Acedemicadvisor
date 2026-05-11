import { AlertTriangle, ShieldCheck, TrendingDown, AlertCircle } from "lucide-react";
import type { RiskLevel } from "@/lib/mocks/students";
import { cn } from "@/lib/utils";

const STYLES: Record<
  RiskLevel,
  { label: string; cls: string; icon: React.ComponentType<{ className?: string }> }
> = {
  critical: {
    label: "Critical",
    cls: "bg-destructive/10 text-destructive ring-destructive/20",
    icon: AlertCircle,
  },
  high: {
    label: "High",
    cls: "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400",
    icon: AlertTriangle,
  },
  medium: {
    label: "Medium",
    cls: "bg-brand-yellow/30 text-brand-ink ring-brand-yellow/40",
    icon: TrendingDown,
  },
  low: {
    label: "Low",
    cls: "bg-brand-teal/12 text-brand-teal ring-brand-teal/25",
    icon: ShieldCheck,
  },
};

export function RiskBadge({
  level,
  className,
  showIcon = true,
}: {
  level: RiskLevel;
  className?: string;
  showIcon?: boolean;
}) {
  const style = STYLES[level];
  const I = style.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        style.cls,
        className,
      )}
    >
      {showIcon && <I className="size-3.5" />}
      {style.label}
    </span>
  );
}
