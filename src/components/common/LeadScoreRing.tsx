import { cn } from "@/lib/utils";

export function LeadScoreRing({
  score,
  size = "md",
  className,
}: {
  score: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dim = size === "sm" ? 28 : size === "lg" ? 64 : 40;
  const stroke = size === "sm" ? 3 : size === "lg" ? 5 : 4;
  const radius = (dim - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);

  const tone =
    score >= 85
      ? "text-brand-teal"
      : score >= 70
        ? "text-brand-yellow"
        : score >= 50
          ? "text-amber-600"
          : "text-destructive";

  const fontSize =
    size === "sm" ? "text-[10px]" : size === "lg" ? "text-lg" : "text-xs";

  return (
    <div
      className={cn("relative grid shrink-0 place-items-center", className)}
      style={{ width: dim, height: dim }}
    >
      <svg
        viewBox={`0 0 ${dim} ${dim}`}
        width={dim}
        height={dim}
        className={tone}
      >
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          opacity={0.18}
        />
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${dim / 2} ${dim / 2})`}
        />
      </svg>
      <span
        className={cn(
          "absolute font-semibold tabular-nums leading-none",
          fontSize,
          tone,
        )}
      >
        {score}
      </span>
    </div>
  );
}
