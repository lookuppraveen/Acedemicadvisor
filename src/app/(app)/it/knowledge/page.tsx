"use client";

import { useMemo, useState } from "react";
import { BookOpen, Edit3, Eye, Plus, Search, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { KB_ARTICLES } from "@/lib/mocks/kbArticles";
import { useUIStore } from "@/lib/store/uiStore";
import { cn } from "@/lib/utils";

const CATEGORIES = ["All", "Account", "Email", "Network", "Printer", "VPN", "Workstation"] as const;

export default function ItKnowledgePage() {
  const setChatOpen = useUIStore((s) => s.setChatOpen);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return KB_ARTICLES.filter((a) => {
      if (category !== "All" && a.category !== category) return false;
      if (term && !`${a.title} ${a.excerpt}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [search, category]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Knowledge base</h1>
          <p className="text-sm text-muted-foreground">
            {KB_ARTICLES.length} articles · powering AI ticket triage
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setChatOpen(true, "IT KB", "kb-link")}
            className="gap-2"
          >
            <Sparkles className="size-3.5 text-brand-teal" />
            Ask the KB
          </Button>
          <Button variant="primary" className="gap-2">
            <Plus className="size-4" />
            New article
          </Button>
        </div>
      </header>

      <Card className="flex flex-col gap-3 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles…"
            className="h-10 pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => {
            const active = category === c;
            return (
              <button suppressHydrationWarning
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={cn("rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-brand-teal bg-brand-teal/10 text-brand-teal"
                    : "border-border bg-card text-muted-foreground hover:border-brand-teal/40",
                )}
              >
                {c}
              </button>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((a) => (
          <Card
            id={a.id}
            key={a.id}
            className="flex flex-col gap-3 p-5"
          >
            <header className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-teal/12 text-brand-teal">
                <BookOpen className="size-4" strokeWidth={1.75} />
              </span>
              <div className="flex flex-col gap-0.5">
                <Badge variant="secondary" className="w-fit bg-muted text-muted-foreground">
                  {a.category}
                </Badge>
                <h3 className="text-sm font-semibold">{a.title}</h3>
              </div>
            </header>
            <p className="text-sm leading-relaxed text-foreground/85">{a.excerpt}</p>
            <footer className="flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="size-3" />
                {a.views} views · updated {a.updatedAt}
              </span>
              <Button variant="ghost" size="sm" className="gap-1.5">
                <Edit3 className="size-3.5" />
                Edit
              </Button>
            </footer>
          </Card>
        ))}
      </div>
    </div>
  );
}
