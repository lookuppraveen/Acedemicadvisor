"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  Edit3,
  Plus,
  Search,
  Sparkles,
  Star,
  Verified,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useUIStore } from "@/lib/store/uiStore";
import { cn } from "@/lib/utils";

interface Fact {
  id: string;
  category: string;
  question: string;
  answer: string;
  verifiedAt: string;
  trending?: boolean;
}

const FACTS: Fact[] = [
  { id: "f1", category: "Tuition & Aid", question: "What is the tuition for the MS Data Science program? ", answer: "$48,200 per year (Fall + Spring). Merit-based scholarships cover up to 40% for top-quartile applicants. Need-based aid is reviewed separately and announced with the admit decision.", verifiedAt: "May 1, 2026", trending: true },
  { id: "f2", category: "Tuition & Aid", question: "Are international students eligible for scholarships? ", answer: "Yes. The Global Excellence Award covers up to 25% of tuition for non-domestic students who exceed the cohort median on key admissions criteria.", verifiedAt: "Apr 18, 2026" },
  { id: "f3", category: "Application", question: "When is the next application deadline? ", answer: "Round 2 closes June 15, 2026. We accept rolling applications through August for the spring cohort.", verifiedAt: "May 5, 2026", trending: true },
  { id: "f4", category: "Application", question: "Do I need GRE/GMAT scores? ", answer: "Standardized tests are optional for the MS DS and MBA programs through 2027. Strong portfolios and case studies can substitute for test scores.", verifiedAt: "Apr 22, 2026" },
  { id: "f5", category: "Curriculum", question: "How long is the MS Data Science program? ", answer: "16 months full-time, including a 12-week capstone with an industry partner. Part-time options are 24–28 months.", verifiedAt: "Mar 30, 2026" },
  { id: "f6", category: "Curriculum", question: "Can I focus on healthcare AI? ", answer: "Yes — the Health-AI Capstone track pairs you with a hospital-system partner and 2 dedicated faculty. We've placed 38 students in this track since 2023.", verifiedAt: "Apr 12, 2026" },
  { id: "f7", category: "Career outcomes", question: "What are placement rates for MBA graduates? ", answer: "94% of the 2024 cohort accepted offers within 90 days of graduation. Median base salary was $128k; average sign-on bonus was $22k.", verifiedAt: "Apr 8, 2026" },
  { id: "f8", category: "Campus & Life", question: "Is on-campus housing guaranteed? ", answer: "Yes for first-year graduate students. We hold a block of 240 single-occupancy units for incoming MS and MBA students.", verifiedAt: "May 2, 2026" },
  { id: "f9", category: "Campus & Life", question: "Are there evening classes for working professionals? ", answer: "Yes — our part-time tracks meet Tuesday/Thursday evenings 6:30–9:00 PM, plus one Saturday per month.", verifiedAt: "Apr 1, 2026" },
];

const CATEGORIES = ["All", "Tuition & Aid", "Application", "Curriculum", "Career outcomes", "Campus & Life"] as const;

export default function KnowledgePage() {
  const setChatOpen = useUIStore((s) => s.setChatOpen);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return FACTS.filter((f) => {
      if (category !== "All" && f.category !== category) return false;
      if (term && !`${f.question} ${f.answer}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [search, category]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Program knowledge</h1>
          <p className="text-sm text-muted-foreground">
            Source of truth for the AI&apos;s instant-answer feature.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setChatOpen(true, "Program knowledge", "fit-summary")}
            className="gap-2"
          >
            <Sparkles className="size-3.5 text-brand-teal" />
            Ask the KB
          </Button>
          <Button variant="primary" className="gap-2">
            <Plus className="size-4" />
            New fact
          </Button>
        </div>
      </header>

      <Card className="flex flex-col gap-3 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search the knowledge base…"
            className="h-10 pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button suppressHydrationWarning
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn("rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-brand-teal bg-brand-teal/10 text-brand-teal"
                    : "border-border bg-card text-muted-foreground hover:border-brand-teal/40",
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </Card>

      <ol className="flex flex-col gap-3">
        {filtered.map((f) => (
          <Card key={f.id} className="flex flex-col gap-3 p-5">
            <header className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-teal/12 text-brand-teal">
                  <BookOpen className="size-4" strokeWidth={1.75} />
                </span>
                <div className="flex flex-col gap-1">
                  <Badge variant="secondary" className="w-fit bg-muted text-muted-foreground">
                    {f.category}
                  </Badge>
                  <h3 className="text-sm font-semibold">{f.question}</h3>
                </div>
              </div>
              {f.trending && (
                <Badge
                  variant="secondary"
                  className="gap-1 bg-brand-yellow/30 text-brand-ink"
                >
                  <Star className="size-3" />
                  Trending
                </Badge>
              )}
            </header>
            <p className="text-sm leading-relaxed text-foreground/85">{f.answer}</p>
            <footer className="flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Verified className="size-3.5 text-brand-teal" />
                Verified {f.verifiedAt}
              </span>
              <Button variant="ghost" size="sm" className="gap-1.5">
                <Edit3 className="size-3.5" />
                Edit
              </Button>
            </footer>
          </Card>
        ))}
      </ol>
    </div>
  );
}
