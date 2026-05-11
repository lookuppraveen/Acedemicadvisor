"use client";

import { Code2, FileText, PlayCircle, Plus, Sparkles, Terminal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUIStore } from "@/lib/store/uiStore";
import { cn } from "@/lib/utils";

interface ScriptItem {
  id: string;
  name: string;
  description: string;
  language: "PowerShell" |"Bash" |"Python";
  category: "Account" |"Network" |"Email" |"Workstation" |"Cleanup";
  vetted: boolean;
  runs: number;
  lastRun: string;
}

const SCRIPTS: ScriptItem[] = [
  { id: "s1", name: "AD password reset (vetted)", description: "Reset, unlock, and force change-at-next-sign-in.", language: "PowerShell", category: "Account", vetted: true, runs: 146, lastRun: "12 min ago" },
  { id: "s2", name: "Force fresh SAML assertion", description: "Sign user out of all SSO sessions; clear SP cookie cache.", language: "PowerShell", category: "Account", vetted: true, runs: 84, lastRun: "1 hour ago" },
  { id: "s3", name: "Print server lease cleanup", description: "Re-claim stale DHCP leases for offline printers.", language: "PowerShell", category: "Network", vetted: true, runs: 21, lastRun: "Yesterday" },
  { id: "s4", name: "Postfix rolling restart", description: "Drain queue and reload postfix on each MTA host.", language: "Bash", category: "Email", vetted: false, runs: 4, lastRun: "May 8" },
  { id: "s5", name: "SCCM package rollback", description: "Roll back the most recent broken push from a host group.", language: "PowerShell", category: "Workstation", vetted: true, runs: 6, lastRun: "Apr 30" },
  { id: "s6", name: "Logfile cleanup (>30 days)", description: "Compress + archive logs older than 30 days off the gateway.", language: "Bash", category: "Cleanup", vetted: true, runs: 32, lastRun: "May 1" },
];

const CATEGORY_TONE: Record<ScriptItem["category"], string> = {
  Account: "bg-brand-teal/12 text-brand-teal",
  Network: "bg-blue-500/10 text-blue-700",
  Email: "bg-amber-500/10 text-amber-700",
  Workstation: "bg-fuchsia-500/10 text-fuchsia-700",
  Cleanup: "bg-muted text-muted-foreground",
};

export default function ScriptsPage() {
  const setChatOpen = useUIStore((s) => s.setChatOpen);
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Script library</h1>
          <p className="text-sm text-muted-foreground">
            {SCRIPTS.length} vetted scripts · {SCRIPTS.reduce((s, x) => s + x.runs, 0)} total runs
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setChatOpen(true, "Script library", "fix-script")}
            className="gap-2"
          >
            <Sparkles className="size-3.5 text-brand-teal" />
            Generate from intent
          </Button>
          <Button variant="primary" className="gap-2">
            <Plus className="size-4" />
            New script
          </Button>
        </div>
      </header>

      <Card className="flex items-start gap-4 border-brand-yellow/40 bg-brand-yellow/15 p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-ink text-brand-yellow">
          <Sparkles className="size-5" strokeWidth={1.75} />
        </span>
        <p className="flex-1 text-sm leading-relaxed text-brand-ink">
          <span className="font-semibold">AI tip:</span> the AD password-reset script
          has run 146× this week — six different requesters reported the same root
          cause. Consider drafting a self-service flow for end users.
        </p>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setChatOpen(true, "Self-service flow", "kb-link")}
        >
          See pattern
        </Button>
      </Card>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {SCRIPTS.map((s) => (
          <Card key={s.id} className="flex flex-col gap-3 p-4">
            <header className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-ink text-brand-yellow">
                  <Terminal className="size-4" strokeWidth={1.75} />
                </span>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold">{s.name}</span>
                  <span className="text-xs text-muted-foreground">{s.description}</span>
                </div>
              </div>
              {s.vetted && (
                <Badge
                  variant="secondary"
                  className="bg-brand-teal/12 text-brand-teal"
                >
                  Vetted
                </Badge>
              )}
            </header>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <Badge variant="secondary" className="bg-muted">
                <Code2 className="size-3" />
                {s.language}
              </Badge>
              <Badge
                variant="secondary"
                className={cn(CATEGORY_TONE[s.category])}
              >
                {s.category}
              </Badge>
              <span className="ml-auto text-muted-foreground">
                {s.runs} runs · last {s.lastRun}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
              <Button variant="ghost" size="sm" className="gap-1.5">
                <FileText className="size-3.5" />
                Open
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5"
              >
                <PlayCircle className="size-3.5 text-brand-teal" />
                Run
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
