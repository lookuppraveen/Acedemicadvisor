"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/common/Icon";
import { usePersona } from "@/lib/persona/PersonaProvider";
import { cn } from "@/lib/utils";

const ROLE_ICONS: Record<string, string> = {
  advisor: "Compass",
  recruiter: "UserPlus",
  faculty: "GraduationCap",
  it: "Wrench",
  admin: "ShieldCheck",
};

export function PersonaSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const { persona, setPersona, availablePersonas, user } = usePersona();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className={cn(
              "h-auto w-full justify-between gap-2 rounded-lg border border-sidebar-border/60 bg-sidebar-accent/40 px-3 py-2.5 text-left text-sidebar-foreground hover:bg-sidebar-accent/80 hover:text-sidebar-foreground",
              collapsed && "justify-center px-2",
            )}
          />
        }
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-brand-teal/15 text-brand-teal">
            <Icon name={ROLE_ICONS[persona.id] ?? "Compass"} className="size-4" />
          </span>
          {!collapsed && (
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-[11px] uppercase tracking-wide text-sidebar-foreground/60">
                {user.tenant.name}
              </span>
              <span className="truncate text-sm font-medium">
                {persona.label}
              </span>
            </span>
          )}
        </span>
        {!collapsed && <ChevronsUpDown className="size-4 opacity-60" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Switch persona
        </DropdownMenuLabel>
        {availablePersonas.map((p) => (
          <DropdownMenuItem
            key={p.id}
            onSelect={() => setPersona(p.id)}
            className="flex items-start gap-3 py-2.5"
          >
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-muted text-foreground">
              <Icon name={ROLE_ICONS[p.id] ?? "Compass"} className="size-4" />
            </span>
            <span className="flex flex-1 flex-col gap-0.5">
              <span className="text-sm font-medium">{p.label}</span>
              <span className="text-xs text-muted-foreground">{p.tagline}</span>
            </span>
            {persona.id === p.id && <Check className="size-4 text-brand-teal" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-xs text-muted-foreground">
          Demo mode · all personas unlocked
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
