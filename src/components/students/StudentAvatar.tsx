import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function StudentAvatar({
  initials,
  hue,
  size = "md",
  className,
}: {
  initials: string;
  hue: number;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const dim =
    size === "sm" ? "size-7 text-[11px]" :
    size === "lg" ? "size-12 text-base" :
    size === "xl" ? "size-20 text-2xl" :
    "size-9 text-xs";
  return (
    <Avatar className={cn(dim, className)}>
      <AvatarFallback
        className="font-semibold text-foreground/90"
        style={{
          backgroundColor: `oklch(0.93 0.04 ${hue})`,
          color: `oklch(0.32 0.06 ${hue})`,
        }}
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
