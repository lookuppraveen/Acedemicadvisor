import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles } from "lucide-react";

export function PlaceholderPage({
  title,
  step,
  description,
}: {
  title: string;
  step: number;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Badge
          variant="secondary"
          className="w-fit bg-brand-yellow/30 text-brand-ink hover:bg-brand-yellow/40"
        >
          Step {step}
        </Badge>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
      </header>
      <Card className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-brand-teal/12 text-brand-teal">
          <Sparkles className="size-5" strokeWidth={1.75} />
        </span>
        <h2 className="text-base font-semibold">Coming in Step {step}</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          The shell, persona context, and AI drawer slot are wired up. The detailed
          experience for this surface ships in step {step}.
        </p>
      </Card>
    </div>
  );
}
