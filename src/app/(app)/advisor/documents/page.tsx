"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Download,
  ExternalLink,
  Eye,
  File,
  FileSearch,
  FileText,
  Filter,
  Flag,
  HardDrive,
  ListChecks,
  PenLine,
  Plus,
  Search,
  Share2,
  ShieldAlert,
  Sparkles,
  ThumbsUp,
  Upload,
  Wallet,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  DOCUMENTS,
  type DocumentRecord,
  type DocumentStatus,
  type DocumentType,
} from "@/lib/mocks/documents";
import { useUIStore } from "@/lib/store/uiStore";
import { UploadDocumentDialog } from "@/components/documents/UploadDocumentDialog";
import { cn } from "@/lib/utils";

const TYPE_META: Record<
  DocumentType,
  { label: string; icon: LucideIcon; tone: string }
> = {
  transcript: { label: "Transcript", icon: FileText, tone: "bg-brand-teal/12 text-brand-teal" },
  plan: { label: "Academic plan", icon: ListChecks, tone: "bg-blue-500/10 text-blue-700" },
  financial: { label: "Financial", icon: Wallet, tone: "bg-emerald-500/10 text-emerald-700" },
  appeal: { label: "Appeal", icon: ShieldAlert, tone: "bg-destructive/10 text-destructive" },
  recommendation: { label: "Recommendation", icon: ThumbsUp, tone: "bg-fuchsia-500/10 text-fuchsia-700" }, "personal-statement": { label: "Personal statement", icon: PenLine, tone: "bg-amber-500/10 text-amber-700" },
  registration: { label: "Registration", icon: ClipboardList, tone: "bg-violet-500/10 text-violet-700" },
  audit: { label: "Degree audit", icon: ClipboardCheck, tone: "bg-cyan-500/10 text-cyan-700" },
  syllabus: { label: "Syllabus", icon: BookOpen, tone: "bg-slate-500/10 text-slate-700" },
  other: { label: "Other", icon: File, tone: "bg-muted text-muted-foreground" },
};

const STATUS_META: Record<
  DocumentStatus,
  { label: string; tone: string; icon: LucideIcon }
> = {"ai-processed": { label: "AI processed", tone: "bg-brand-teal/12 text-brand-teal ring-brand-teal/25", icon: CheckCircle2 }, "pending-review": { label: "Pending review", tone: "bg-brand-yellow/30 text-brand-ink ring-brand-yellow/40", icon: Clock }, "awaiting-action": { label: "Awaiting action", tone: "bg-destructive/10 text-destructive ring-destructive/20", icon: Flag },
  archived: { label: "Archived", tone: "bg-muted text-muted-foreground ring-border", icon: Archive },
};

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.round(diff / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.round(days / 7)} weeks ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function DocumentsPage() {
  const setChatOpen = useUIStore((s) => s.setChatOpen);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<Set<DocumentType>>(new Set());
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openDoc, setOpenDoc] = useState<DocumentRecord | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return DOCUMENTS.filter((d) => {
      if (typeFilter.size > 0 && !typeFilter.has(d.type)) return false;
      if (statusFilter !== "all" && d.status !== statusFilter) return false;
      if (term && !`${d.name} ${d.studentName} ${d.aiSummary}`.toLowerCase().includes(term))
        return false;
      return true;
    });
  }, [search, typeFilter, statusFilter]);

  const totalSize = useMemo(() => {
    const kb = DOCUMENTS.reduce((acc, d) => {
      const num = parseFloat(d.size);
      const isMb = d.size.toLowerCase().includes("mb");
      return acc + (isMb ? num * 1024 : num);
    }, 0);
    return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.round(kb)} KB`;
  }, []);

  const stats = {
    total: DOCUMENTS.length,
    pending: DOCUMENTS.filter((d) => d.status === "pending-review").length,
    action: DOCUMENTS.filter((d) => d.status === "awaiting-action").length,
    storage: totalSize,
  };

  const toggleType = (t: DocumentType) => {
    setTypeFilter((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearFilters = () => {
    setSearch("");
    setTypeFilter(new Set());
    setStatusFilter("all");
  };

  const bulkSummarize = () => {
    const count = selected.size;
    toast.success(`AI summary queued for ${count} document${count > 1 ? "s" :""}`, {
      description: "Citations will appear in each doc within ~30 seconds.",
    });
    setSelected(new Set());
  };

  const activeFilters =
    typeFilter.size + (statusFilter !== "all" ? 1 : 0) + (search ? 1 : 0);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Documents</h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length} of {DOCUMENTS.length} documents · AI summarizes every
            upload and surfaces what needs your attention.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setChatOpen(true, "Documents overview", "summarize")}
            className="gap-2"
          >
            <Sparkles className="size-3.5 text-brand-teal" />
            Ask AI across docs
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setUploadOpen(true)}
            className="gap-2"
          >
            <Upload className="size-3.5" />
            Upload document
          </Button>
        </div>
      </header>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total documents"
          value={String(stats.total)}
          icon={<FileSearch className="size-4" />}
          tone="brand"
        />
        <StatCard
          label="Pending review"
          value={String(stats.pending)}
          icon={<Clock className="size-4" />}
          tone="yellow"
        />
        <StatCard
          label="Awaiting action"
          value={String(stats.action)}
          icon={<Flag className="size-4" />}
          tone="red"
        />
        <StatCard
          label="Storage used"
          value={stats.storage}
          icon={<HardDrive className="size-4" />}
          tone="muted"
        />
      </section>

      {/* Filter bar */}
      <Card className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-55">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by file name, student, or AI summary…"
              className="h-9 pl-9"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v ?? "all")}
          >
            <SelectTrigger className="h-9 w-45">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any status</SelectItem>
              <SelectItem value="ai-processed">AI processed</SelectItem>
              <SelectItem value="pending-review">Pending review</SelectItem>
              <SelectItem value="awaiting-action">Awaiting action</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
          {activeFilters > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="ml-auto gap-1 text-muted-foreground"
            >
              <X className="size-3.5" />
              Clear ({activeFilters})
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Filter className="size-3" />
            Type
          </span>
          {(Object.keys(TYPE_META) as DocumentType[]).map((t) => {
            const def = TYPE_META[t];
            const count = DOCUMENTS.filter((d) => d.type === t).length;
            const active = typeFilter.has(t);
            const Icon = def.icon;
            return (
              <button
                key={t}
                type="button"
                onClick={() => toggleType(t)}
                className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-brand-teal bg-brand-teal/10 text-brand-teal"
                    : "border-border bg-card text-muted-foreground hover:border-brand-teal/40",
                )}
              >
                <Icon className="size-3.5" />
                {def.label}
                <span
                  className={cn("rounded-full px-1 text-[10px]",
                    active ? "bg-brand-teal/15" : "bg-muted",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Bulk-action bar */}
      {selected.size > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-teal/30 bg-brand-teal/8 px-4 py-3">
          <span className="text-sm font-semibold text-brand-teal">
            {selected.size} document{selected.size > 1 ? "s" :""} selected
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelected(new Set())}
              className="gap-1"
            >
              <X className="size-3.5" />
              Clear
            </Button>
            <Button variant="primary"
              size="sm"
              onClick={bulkSummarize}
              className="gap-2"
            >
              <Sparkles className="size-3.5 text-brand-yellow" />
              Bulk summarize with AI
            </Button>
          </div>
        </div>
      )}

      {/* Documents grid */}
      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
            <FileSearch className="size-5" />
          </span>
          <h3 className="text-base font-semibold">No documents match</h3>
          <p className="max-w-md text-sm text-muted-foreground">
            Try removing some filters, or upload your first document for this caseload.
          </p>
          <Button variant="outline" onClick={clearFilters} className="gap-2">
            <X className="size-4" />
            Clear filters
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((doc) => (
            <DocumentCard
              key={doc.id}
              doc={doc}
              selected={selected.has(doc.id)}
              onToggleSelect={() => toggleSelect(doc.id)}
              onOpen={() => setOpenDoc(doc)}
              onSummarize={() =>
                setChatOpen(true, `${doc.studentName} · ${doc.name}`, "summarize")
              }
            />
          ))}
        </div>
      )}

      {/* Detail dialog */}
      <DocumentDetail
        doc={openDoc}
        onClose={() => setOpenDoc(null)}
        onSummarize={(d) =>
          setChatOpen(true, `${d.studentName} · ${d.name}`, "summarize")
        }
      />

      <UploadDocumentDialog open={uploadOpen} onOpenChange={setUploadOpen} />
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*                              SUB-COMPONENTS                            */
/* ---------------------------------------------------------------------- */

function DocumentCard({
  doc,
  selected,
  onToggleSelect,
  onOpen,
  onSummarize,
}: {
  doc: DocumentRecord;
  selected: boolean;
  onToggleSelect: () => void;
  onOpen: () => void;
  onSummarize: () => void;
}) {
  const type = TYPE_META[doc.type];
  const status = STATUS_META[doc.status];
  const TypeIcon = type.icon;
  const StatusIcon = status.icon;

  return (
    <Card
      className={cn("group/doc relative flex h-full cursor-pointer flex-col gap-3 p-5 transition-all hover:-translate-y-0.5 hover:shadow-md",
        selected && "ring-2 ring-brand-teal/30 border-brand-teal/40",
        doc.flagged && !selected && "ring-1 ring-destructive/20",
      )}
      onClick={onOpen}
    >
      <header className="flex items-start gap-3">
        <div className="absolute right-4 top-4">
          <Checkbox
            checked={selected}
            onCheckedChange={onToggleSelect}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Select ${doc.name}`}
          />
        </div>
        <span
          className={cn("grid size-11 shrink-0 place-items-center rounded-xl",
            type.tone,
          )}
        >
          <TypeIcon className="size-5" strokeWidth={1.75} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant="secondary"
              className={cn("text-[10px]", type.tone)}
            >
              {type.label}
            </Badge>
            {doc.flagged && (
              <Badge
                variant="secondary"
                className="bg-destructive/10 text-destructive"
              >
                <Flag className="size-3" />
                Flagged
              </Badge>
            )}
          </div>
          <h3 className="line-clamp-1 pr-8 text-sm font-semibold">{doc.name}</h3>
          <Link
            href={`/advisor/students/${doc.studentId}`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-brand-teal"
          >
            <span
              className="grid size-5 shrink-0 place-items-center rounded text-[9px] font-semibold"
              style={{
                backgroundColor: `oklch(0.93 0.04 ${doc.studentHue})`,
                color: `oklch(0.32 0.06 ${doc.studentHue})`,
              }}
            >
              {doc.studentInitials}
            </span>
            <span className="truncate font-medium">{doc.studentName}</span>
          </Link>
        </div>
      </header>

      <div className="rounded-lg bg-muted/40 p-3">
        <span className="mb-1 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          <Sparkles className="size-3 text-brand-teal" />
          AI summary
        </span>
        <p className="line-clamp-3 text-xs leading-relaxed text-foreground/85">
          {doc.aiSummary}
        </p>
      </div>

      <footer className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span
            className={cn("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium ring-1 ring-inset",
              status.tone,
            )}
          >
            <StatusIcon className="size-2.5" />
            {status.label}
          </span>
          {doc.shared && (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <Share2 className="size-3" />
              Shared
            </span>
          )}
        </span>
        <span className="inline-flex items-center gap-2">
          <span>{doc.size}</span>
          <span>·</span>
          <span>{formatRelative(doc.uploadedAt)}</span>
        </span>
      </footer>

      <div className="flex items-center justify-between gap-1 border-t border-border pt-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onSummarize();
          }}
          className="gap-1.5"
        >
          <Sparkles className="size-3.5 text-brand-teal" />
          Summarize
        </Button>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Preview"
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
          >
            <Eye className="size-3.5 text-muted-foreground" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Download"
            onClick={(e) => {
              e.stopPropagation();
              toast.success(`Downloading ${doc.name}`);
            }}
          >
            <Download className="size-3.5 text-muted-foreground" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

function DocumentDetail({
  doc,
  onClose,
  onSummarize,
}: {
  doc: DocumentRecord | null;
  onClose: () => void;
  onSummarize: (d: DocumentRecord) => void;
}) {
  if (!doc) return null;
  const type = TYPE_META[doc.type];
  const status = STATUS_META[doc.status];
  const TypeIcon = type.icon;
  const StatusIcon = status.icon;

  return (
    <Dialog open={!!doc} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl gap-0 p-0">
        <DialogHeader className="border-b border-border px-6 py-4">
          <div className="flex items-start gap-3">
            <span
              className={cn("grid size-11 shrink-0 place-items-center rounded-xl",
                type.tone,
              )}
            >
              <TypeIcon className="size-5" strokeWidth={1.75} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="secondary" className={cn("text-[10px]", type.tone)}>
                  {type.label}
                </Badge>
                <span
                  className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset",
                    status.tone,
                  )}
                >
                  <StatusIcon className="size-3" />
                  {status.label}
                </span>
                {doc.flagged && (
                  <Badge variant="secondary" className="bg-destructive/10 text-destructive">
                    <Flag className="size-3" />
                    Flagged
                  </Badge>
                )}
              </div>
              <DialogTitle className="text-base">{doc.name}</DialogTitle>
              <DialogDescription className="text-xs">
                {doc.studentName} · {doc.size} · {doc.pageCount} page
                {doc.pageCount > 1 ? "s" :""} · uploaded {formatRelative(doc.uploadedAt)} by{""}
                {doc.uploadedBy}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-5 px-6 py-5">
          {/* AI summary */}
          <section className="flex flex-col gap-3 rounded-xl border border-brand-yellow/40 bg-brand-yellow/15 p-4">
            <header className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-ink/70">
                <Sparkles className="size-3.5 text-brand-ink" />
                AI summary
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onSummarize(doc)}
                className="gap-1.5 border-brand-ink/15 bg-white/40 hover:bg-white/60"
              >
                <Sparkles className="size-3.5 text-brand-teal" />
                Open in co-pilot
              </Button>
            </header>
            <p className="text-sm leading-relaxed text-brand-ink">
              {doc.aiSummary}
            </p>
          </section>

          {/* Key findings */}
          <section className="flex flex-col gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Key findings
            </h4>
            <ul className="flex flex-col gap-2">
              {doc.keyFindings.map((finding, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 text-sm"
                >
                  <span className="mt-1 size-1.5 shrink-0 rounded-full bg-brand-teal" />
                  <span className="leading-relaxed">{finding}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Mock preview */}
          <section className="flex flex-col gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Preview
            </h4>
            <div className="flex h-40 items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/30 text-sm text-muted-foreground">
              <TypeIcon className="size-5" />
              <span>
                {doc.pageCount}-page {type.label.toLowerCase()} preview will render here
              </span>
            </div>
          </section>

          <Separator />

          <footer className="flex flex-wrap items-center justify-between gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-muted-foreground"
            >
              Close
            </Button>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.success("Shared (mock)")}
                className="gap-1.5"
              >
                <Share2 className="size-3.5" />
                Share
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.success(`Downloading ${doc.name}`)}
                className="gap-1.5"
              >
                <Download className="size-3.5" />
                Download
              </Button>
              <Button
                variant="primary"
                size="sm"
                render={
                  <Link
                    href={`/advisor/students/${doc.studentId}?tab=documents`}
                  />
                }
                nativeButton={false}
                className="gap-1.5"
              >
                Open student
                <ExternalLink className="size-3.5" />
              </Button>
            </div>
          </footer>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StatCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone: "brand" |"yellow" |"red" |"muted";
}) {
  const palette = {
    brand: "bg-brand-teal/12 text-brand-teal",
    yellow: "bg-brand-yellow/30 text-brand-ink",
    red: "bg-destructive/10 text-destructive",
    muted: "bg-muted text-foreground",
  }[tone];
  return (
    <Card className="flex items-center gap-4 p-4">
      <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", palette)}>
        {icon}
      </span>
      <div className="flex flex-col">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span className="text-2xl font-semibold tabular-nums">{value}</span>
      </div>
    </Card>
  );
}

// Suppress unused-import lint by referencing Plus in default toast description
void Plus;
