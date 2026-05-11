"use client";

import {
  AlertTriangle,
  CheckCircle2,
  CircleSlash,
  Database,
  ExternalLink,
  RefreshCw,
  Settings,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/common/Icon";
import { CONNECTORS, type Connector } from "@/lib/mocks/admin";
import { cn } from "@/lib/utils";

const STATUS_TONE: Record<Connector["status"], string> = {
  connected: "bg-brand-teal/12 text-brand-teal", "needs-attention":"bg-amber-500/10 text-amber-700", "not-connected":"bg-muted text-muted-foreground",
};

const STATUS_LABEL: Record<Connector["status"], string> = {
  connected: "Connected", "needs-attention":"Needs attention", "not-connected":"Not connected",
};

export default function IntegrationsPage() {
  const grouped = CONNECTORS.reduce(
    (acc, c) => {
      (acc[c.category] = acc[c.category] ?? []).push(c);
      return acc;
    },
    {} as Record<Connector["category"], Connector[]>,
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Integrations</h1>
          <p className="text-sm text-muted-foreground">
            {CONNECTORS.filter((c) => c.status === "connected").length} of{""}
            {CONNECTORS.length} connectors active
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <RefreshCw className="size-4" />
          Sync all
        </Button>
      </header>

      {Object.entries(grouped).map(([category, list]) => (
        <section key={category} className="flex flex-col gap-3">
          <header>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {category}
            </h2>
          </header>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {list.map((c) => (
              <Card key={c.id} className="flex flex-col gap-3 p-5">
                <header className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <span
                      className={cn("grid size-10 shrink-0 place-items-center rounded-xl",
                        c.status === "connected"
                          ? "bg-brand-teal/12 text-brand-teal"
                          : c.status === "needs-attention"
                            ? "bg-amber-500/10 text-amber-700"
                            : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Icon name={c.icon} className="size-5" />
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold">{c.name}</span>
                      <span className="text-[11px] text-muted-foreground">
                        {c.vendor}
                      </span>
                    </div>
                  </div>
                  <span
                    className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
                      STATUS_TONE[c.status],
                    )}
                  >
                    {c.status === "connected" ? (
                      <CheckCircle2 className="size-3" />
                    ) : c.status === "needs-attention" ? (
                      <AlertTriangle className="size-3" />
                    ) : (
                      <CircleSlash className="size-3" />
                    )}
                    {STATUS_LABEL[c.status]}
                  </span>
                </header>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  {c.notes}
                </p>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded-md bg-muted/40 p-2">
                    <span className="block text-muted-foreground">Last sync</span>
                    <span className="font-medium">{c.lastSync}</span>
                  </div>
                  {c.records !== null ? (
                    <div className="rounded-md bg-muted/40 p-2">
                      <span className="block text-muted-foreground">Records</span>
                      <span className="font-medium tabular-nums">
                        {c.records.toLocaleString()}
                      </span>
                    </div>
                  ) : (
                    <div className="rounded-md bg-muted/40 p-2">
                      <span className="block text-muted-foreground">Mode</span>
                      <span className="font-medium">Live</span>
                    </div>
                  )}
                </div>

                <footer className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  {c.status === "not-connected" ? (
                    <Button variant="primary"
                      size="sm"
                      className="gap-1.5"
                    >
                      Connect
                    </Button>
                  ) : (
                    <Button variant="ghost" size="sm" className="gap-1.5">
                      <Settings className="size-3.5" />
                      Configure
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
                    <ExternalLink className="size-3.5" />
                    Vendor docs
                  </Button>
                </footer>
              </Card>
            ))}
          </div>
        </section>
      ))}

      <Card className="flex items-start gap-3 border-dashed bg-muted/30 p-5">
        <Database className="mt-0.5 size-4 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Looking for a connector that isn&apos;t listed?{""}
          <a className="font-medium text-brand-teal hover:underline" href="#">
            Request an integration →
          </a>
        </p>
      </Card>
    </div>
  );
}
