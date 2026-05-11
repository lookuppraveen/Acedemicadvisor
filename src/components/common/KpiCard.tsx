import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/common/Icon";
import { Sparkline } from "@/components/common/Sparkline";
import { cn } from "@/lib/utils";
import type { Kpi } from "@/lib/mocks/kpis";

const TONE: Record<Kpi["tone"], { sparkColor: string; deltaPositive: string; deltaNegative: string }> = {
  positive: {
    sparkColor: "text-brand-teal",
    deltaPositive: "text-brand-teal bg-brand-teal/10",
    deltaNegative: "text-destructive bg-destructive/10",
  },
  warning: {
    sparkColor: "text-amber-600",
    deltaPositive: "text-destructive bg-destructive/10",
    deltaNegative: "text-brand-teal bg-brand-teal/10",
  },
  neutral: {
    sparkColor: "text-muted-foreground",
    deltaPositive: "text-foreground bg-muted",
    deltaNegative: "text-foreground bg-muted",
  },
};

export function KpiCard({ kpi }: { kpi: Kpi }) {
  const palette = TONE[kpi.tone];
  const isUp = kpi.delta > 0;
  const isFlat = kpi.delta === 0;
  const goodDirection =
    kpi.tone === "warning" ? !isUp : kpi.tone === "neutral" ? null : isUp;
  const deltaCls =
    goodDirection === null
      ? "text-foreground bg-muted"
      : goodDirection
        ? palette.deltaPositive
        : palette.deltaNegative;

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {kpi.label}
          </span>
          <span className="text-3xl font-semibold tracking-tight">{kpi.value}</span>
        </div>
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-foreground">
          <Icon name={kpi.icon} className="size-4" />
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium",
              deltaCls,
            )}
          >
            {isFlat ? (
              <Minus className="size-3" />
            ) : isUp ? (
              <ArrowUpRight className="size-3" />
            ) : (
              <ArrowDownRight className="size-3" />
            )}
            {Math.abs(kpi.delta)}%
          </span>
          <span>{kpi.hint}</span>
        </div>
        <Sparkline data={kpi.trend} className={cn("h-7 w-20", palette.sparkColor)} />
      </div>
    </Card>
  );
}
