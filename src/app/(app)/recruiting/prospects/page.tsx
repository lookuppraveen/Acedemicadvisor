"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  Globe2,
  GripVertical,
  LayoutGrid,
  List,
  Mail,
  Search,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LeadScoreRing } from "@/components/common/LeadScoreRing";
import { StudentAvatar } from "@/components/students/StudentAvatar";
import {
  PROSPECTS as INITIAL_PROSPECTS,
  STAGE_ORDER,
  STAGE_LABELS,
  type Prospect,
  type ProspectStage,
} from "@/lib/mocks/prospects";
import { useUIStore } from "@/lib/store/uiStore";
import { cn } from "@/lib/utils";

type ViewMode = "kanban" | "table";

const STAGE_TONE: Record<ProspectStage, string> = {
  inquiry: "bg-slate-500/10 text-slate-700 ring-slate-500/20",
  application: "bg-blue-500/10 text-blue-700 ring-blue-500/20",
  interview: "bg-brand-yellow/30 text-brand-ink ring-brand-yellow/40",
  admit: "bg-brand-teal/12 text-brand-teal ring-brand-teal/25",
  enroll: "bg-emerald-500/12 text-emerald-700 ring-emerald-500/25",
};

export default function ProspectsPage() {
  const [items, setItems] = useState<Prospect[]>(INITIAL_PROSPECTS);
  const [view, setView] = useState<ViewMode>("kanban");
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return items;
    return items.filter((p) =>
      `${p.name} ${p.program} ${p.city} ${p.country} ${p.source}`
        .toLowerCase()
        .includes(term),
    );
  }, [items, search]);

  const grouped = useMemo(
    () =>
      STAGE_ORDER.reduce(
        (acc, stage) => {
          acc[stage] = filtered.filter((p) => p.stage === stage);
          return acc;
        },
        {} as Record<ProspectStage, Prospect[]>,
      ),
    [filtered],
  );

  const handleDragStart = (e: DragStartEvent) => {
    setActiveId(String(e.active.id));
  };

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const target = e.over?.id;
    if (!target) return;
    const id = String(e.active.id);
    const newStage = String(target) as ProspectStage;
    if (!STAGE_ORDER.includes(newStage)) return;
    setItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stage: newStage } : p)),
    );
  };

  const activeProspect = items.find((p) => p.id === activeId) ?? null;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Prospect pipeline</h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length} of {items.length} prospects · drag to move stages
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search prospects…"
              className="h-9 pl-9"
            />
          </div>
          <div className="flex rounded-lg border border-border bg-card p-0.5">
            <Button
              size="sm"
              variant={view === "kanban" ? "secondary" : "ghost"}
              onClick={() => setView("kanban")}
              className="gap-1.5"
            >
              <LayoutGrid className="size-3.5" />
              Kanban
            </Button>
            <Button
              size="sm"
              variant={view === "table" ? "secondary" : "ghost"}
              onClick={() => setView("table")}
              className="gap-1.5"
            >
              <List className="size-3.5" />
              Table
            </Button>
          </div>
        </div>
      </header>

      {view === "kanban" ? (
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 overflow-x-auto pb-4">
            {STAGE_ORDER.map((stage) => (
              <KanbanColumn
                key={stage}
                stage={stage}
                prospects={grouped[stage]}
              />
            ))}
          </div>
          <DragOverlay>
            {activeProspect ? (
              <ProspectCard prospect={activeProspect} overlay />
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <ProspectTable prospects={filtered} />
      )}
    </div>
  );
}

function KanbanColumn({
  stage,
  prospects,
}: {
  stage: ProspectStage;
  prospects: Prospect[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex w-72 shrink-0 flex-col gap-3 rounded-xl border border-border bg-muted/40 p-3 transition-colors",
        isOver && "border-brand-teal bg-brand-teal/8",
      )}
    >
      <header className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
              STAGE_TONE[stage],
            )}
          >
            {STAGE_LABELS[stage]}
          </span>
          <span className="text-xs text-muted-foreground">{prospects.length}</span>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          className="text-muted-foreground"
          aria-label={`Ask AI about ${stage} stage`}
        >
          <Sparkles className="size-3.5 text-brand-teal" />
        </Button>
      </header>
      <div className="flex flex-col gap-2">
        {prospects.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-card/40 p-6 text-center text-xs text-muted-foreground">
            Drop prospects here
          </div>
        ) : (
          prospects.map((p) => (
            <ProspectCard
              key={p.id}
              prospect={p}
            />
          ))
        )}
      </div>
    </div>
  );
}

function ProspectCard({
  prospect,
  overlay,
}: {
  prospect: Prospect;
  overlay?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: prospect.id,
    disabled: overlay,
  });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <Card
      ref={overlay ? undefined : setNodeRef}
      style={style}
      className={cn(
        "group relative flex flex-col gap-3 p-3 transition-shadow",
        isDragging && !overlay && "opacity-30",
        overlay && "shadow-xl ring-1 ring-brand-teal/30",
      )}
    >
      <div className="flex items-start gap-3">
        <button suppressHydrationWarning
          {...listeners}
          {...attributes}
          aria-label="Drag"
          className="mt-1 cursor-grab text-muted-foreground/50 hover:text-foreground active:cursor-grabbing"
          onClick={(e) => e.preventDefault()}
        >
          <GripVertical className="size-4" />
        </button>
        <StudentAvatar
          initials={prospect.initials}
          hue={prospect.avatarHue}
          size="sm"
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Link
            href={`/recruiting/prospects/${prospect.id}`}
            className="truncate text-sm font-semibold hover:text-brand-teal"
            onClick={(e) => e.stopPropagation()}
          >
            {prospect.name}
          </Link>
          <span className="truncate text-[11px] text-muted-foreground">
            {prospect.program}
          </span>
        </div>
        <LeadScoreRing score={prospect.leadScore} size="sm" />
      </div>
      <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Globe2 className="size-3" />
          {prospect.city} · {prospect.country}
        </span>
        <span>{prospect.lastTouchDays}d ago</span>
      </div>
      <div className="flex items-start gap-1.5 rounded-md bg-muted/60 px-2 py-1.5 text-[11px] leading-snug text-muted-foreground">
        <Sparkles className="mt-0.5 size-3 shrink-0 text-brand-teal" />
        <span className="line-clamp-2">{prospect.nextStep}</span>
      </div>
    </Card>
  );
}

function ProspectTable({ prospects }: { prospects: Prospect[] }) {
  const setChatOpen = useUIStore((s) => s.setChatOpen);
  return (
    <Card className="overflow-hidden p-0">
      <div className="max-h-160 overflow-auto">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-card">
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Prospect
              </TableHead>
              <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Program
              </TableHead>
              <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Stage
              </TableHead>
              <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Lead score
              </TableHead>
              <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Source
              </TableHead>
              <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Last touch
              </TableHead>
              <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Next step
              </TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {prospects.map((p) => (
              <TableRow
                key={p.id}
                className="cursor-pointer hover:bg-muted/40"
              >
                <TableCell className="px-4 py-3">
                  <Link
                    href={`/recruiting/prospects/${p.id}`}
                    className="flex items-center gap-3"
                  >
                    <StudentAvatar
                      initials={p.initials}
                      hue={p.avatarHue}
                      size="md"
                    />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium hover:text-brand-teal">
                        {p.name}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {p.email}
                      </span>
                    </div>
                  </Link>
                </TableCell>
                <TableCell className="px-4 py-3 text-sm">{p.program}</TableCell>
                <TableCell className="px-4 py-3">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
                      STAGE_TONE[p.stage],
                    )}
                  >
                    {STAGE_LABELS[p.stage]}
                  </span>
                </TableCell>
                <TableCell className="px-4 py-3">
                  <LeadScoreRing score={p.leadScore} size="sm" />
                </TableCell>
                <TableCell className="px-4 py-3">
                  <Badge variant="secondary" className="bg-muted">
                    {p.source}
                  </Badge>
                </TableCell>
                <TableCell className="px-4 py-3 text-sm text-muted-foreground">
                  {p.lastTouchDays}d ago
                </TableCell>
                <TableCell className="px-4 py-3 text-sm">
                  <span className="line-clamp-1 max-w-65">{p.nextStep}</span>
                </TableCell>
                <TableCell className="px-4 py-3">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Draft outreach to ${p.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setChatOpen(
                        true,
                        `${p.name} · ${p.program}`,
                        "first-touch",
                      );
                    }}
                  >
                    <Mail className="size-3.5 text-brand-teal" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
