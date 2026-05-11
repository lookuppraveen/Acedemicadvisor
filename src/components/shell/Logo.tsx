import { cn } from "@/lib/utils";

export function Logo({
  className,
  variant = "light",
}: {
  className?: string;
  variant?: "light" | "dark";
}) {
  const ink = variant === "light" ? "text-sidebar-foreground" : "text-foreground";
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span
        aria-hidden
        className="grid h-8 w-8 place-items-center rounded-lg bg-brand-yellow font-bold text-brand-ink shadow-sm ring-1 ring-black/5"
      >
        A
      </span>
      <div className="flex flex-col leading-none">
        <span className={cn("text-sm font-semibold tracking-tight", ink)}>
          AI Advising
        </span>
        <span className="text-[11px] font-medium text-brand-teal">
          for Higher Education
        </span>
      </div>
    </div>
  );
}
