"use client";

import { Bell, LifeBuoy, LogOut, Menu, Search, Sparkles, UserCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { usePersona } from "@/lib/persona/PersonaProvider";
import { useUIStore } from "@/lib/store/uiStore";

export function Topbar() {
  const { user, persona } = usePersona();
  const setChatOpen = useUIStore((s) => s.setChatOpen);
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-background/80 px-3 backdrop-blur md:gap-3 md:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={() => setMobileNavOpen(true)}
        aria-label="Open navigation menu"
      >
        <Menu className="size-5" />
      </Button>

      <div className="flex min-w-0 items-center gap-2">
        <Badge
          variant="secondary"
          className="hidden bg-brand-yellow/30 text-brand-ink hover:bg-brand-yellow/40 md:inline-flex"
        >
          {persona.shortLabel}
        </Badge>
        <h1 className="truncate text-sm font-medium text-foreground/80">
          <span className="hidden text-muted-foreground sm:inline">Workspace ·</span>{""}
          <span className="font-semibold">{persona.tagline}</span>
        </h1>
      </div>

      <div className="ml-auto flex flex-1 items-center justify-end gap-2">
        <button suppressHydrationWarning
          type="button"
          className="hidden h-9 w-full max-w-md items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm text-muted-foreground transition-colors hover:bg-muted md:flex"
          onClick={() => setChatOpen(true, "Search")}
        >
          <Search className="size-4" strokeWidth={1.75} />
          <span>Search students, prospects, KBs…</span>
          <kbd className="ml-auto hidden rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium md:inline">
            ⌘K
          </kbd>
        </button>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setChatOpen(true, "Global AI co-pilot")}
          className="gap-2"
          aria-label="Open AI co-pilot"
        >
          <Sparkles className="size-4 text-brand-yellow" />
          <span className="hidden sm:inline">Ask AI</span>
        </Button>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                aria-label="Notifications"
              />
            }
          >
            <Bell className="size-4" strokeWidth={1.75} />
            <span className="absolute right-2 top-2 size-1.5 rounded-full bg-brand-teal" />
          </TooltipTrigger>
          <TooltipContent>Notifications</TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                className="h-9 gap-2 px-1.5"
                aria-label="Open user menu"
              />
            }
          >
            <Avatar className="size-7">
              <AvatarFallback className="bg-brand-teal/15 text-brand-teal text-xs font-semibold">
                {user.initials}
              </AvatarFallback>
            </Avatar>
            <span className="hidden text-sm font-medium md:inline">{user.name}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="flex flex-col gap-0.5">
              <span className="text-sm font-medium">{user.name}</span>
              <span className="truncate text-xs text-muted-foreground">{user.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <UserCircle2 className="size-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem>
              <LifeBuoy className="size-4" />
              Help &amp; support
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive">
              <LogOut className="size-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
