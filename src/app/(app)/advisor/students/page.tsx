"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  type ColumnDef,
  type SortingState,
  type RowSelectionState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  ChevronRight,
  Filter,
  Mail,
  Search,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  STUDENTS,
  RISK_ORDER,
  type RiskLevel,
  type Student,
} from "@/lib/mocks/students";
import { PROGRAMS } from "@/lib/mocks/programs";
import { RiskBadge } from "@/components/common/RiskBadge";
import { StudentAvatar } from "@/components/students/StudentAvatar";
import { useUIStore } from "@/lib/store/uiStore";
import { cn } from "@/lib/utils";

type GpaBand ="all" |"<2.0" |"2.0-2.5" |"2.5-3.0" |"3.0+ ";
type LastContact ="all" |"today" |"week" |"older";

const RISK_FILTER_LABELS: Record<RiskLevel, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export default function StudentsPage() {
  const setChatOpen = useUIStore((s) => s.setChatOpen);

  const [search, setSearch] = useState("");
  const [risks, setRisks] = useState<Set<RiskLevel>>(new Set());
  const [program, setProgram] = useState<string>("all");
  const [gpaBand, setGpaBand] = useState<GpaBand>("all");
  const [lastContact, setLastContact] = useState<LastContact>("all");
  const [sorting, setSorting] = useState<SortingState>([
    { id: "risk", desc: true },
  ]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return STUDENTS.filter((s) => {
      if (term && !`${s.name} ${s.sisId} ${s.program}`.toLowerCase().includes(term))
        return false;
      if (risks.size > 0 && !risks.has(s.riskLevel)) return false;
      if (program !== "all" && s.program !== program) return false;
      if (gpaBand !== "all") {
        const g = s.gpa;
        if (gpaBand === "<2.0" && g >= 2.0) return false;
        if (gpaBand === "2.0-2.5" && (g < 2.0 || g >= 2.5)) return false;
        if (gpaBand === "2.5-3.0" && (g < 2.5 || g >= 3.0)) return false;
        if (gpaBand === "3.0+ " && g < 3.0) return false;
      }
      if (lastContact !== "all") {
        const d = s.lastContactDays;
        if (lastContact === "today" && d > 1) return false;
        if (lastContact === "week" && d > 7) return false;
        if (lastContact === "older" && d <= 7) return false;
      }
      return true;
    });
  }, [search, risks, program, gpaBand, lastContact]);

  const columns = useMemo<ColumnDef<Student>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
            aria-label="Select all"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(!!v)}
            aria-label="Select row"
            onClick={(e) => e.stopPropagation()}
          />
        ),
        size: 40,
      },
      {
        id: "student",
        header: () => <SortableHeader>Student</SortableHeader>,
        accessorFn: (s) => s.name,
        sortingFn: "alphanumeric",
        cell: ({ row }) => {
          const s = row.original;
          return (
            <Link
              href={`/advisor/students/${s.id}`}
              className="flex items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <StudentAvatar initials={s.initials} hue={s.avatarHue} size="md" />
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-medium text-foreground hover:text-brand-teal">
                  {s.name}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {s.sisId} · Year {s.year}
                </span>
              </div>
            </Link>
          );
        },
      },
      {
        id: "program",
        accessorKey: "program",
        header: () => <SortableHeader>Program</SortableHeader>,
        cell: ({ row }) => (
          <span className="text-sm text-foreground/90">{row.original.program}</span>
        ),
      },
      {
        id: "risk",
        accessorFn: (s) => 4 - RISK_ORDER.indexOf(s.riskLevel),
        sortingFn: "basic",
        header: () => <SortableHeader>Risk</SortableHeader>,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <RiskBadge level={row.original.riskLevel} />
            <span className="text-[11px] text-muted-foreground">
              {row.original.riskScore}/100
            </span>
          </div>
        ),
      },
      {
        id: "gpa",
        accessorKey: "gpa",
        header: () => <SortableHeader className="justify-end">GPA</SortableHeader>,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-2">
            <div className="h-1.5 w-14 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-brand-teal"
                style={{ width: `${(row.original.gpa / 4) * 100}%` }}
              />
            </div>
            <span className="w-8 text-right font-mono text-sm tabular-nums">
              {row.original.gpa.toFixed(2)}
            </span>
          </div>
        ),
      },
      {
        id: "lastContact",
        accessorKey: "lastContactDays",
        header: () => <SortableHeader>Last contact</SortableHeader>,
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {row.original.lastContactDays === 0
              ? "Today"
              : row.original.lastContactDays === 1
                ? "Yesterday"
                : `${row.original.lastContactDays}d ago`}
          </span>
        ),
      },
      {
        id: "next",
        header: "Next action",
        cell: ({ row }) => (
          <span className="line-clamp-1 max-w-65 text-sm text-foreground/90">
            {row.original.nextAction}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        size: 80,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              title="Open AI co-pilot"
              onClick={(e) => {
                e.stopPropagation();
                setChatOpen(
                  true,
                  `${row.original.name} · ${row.original.sisId}`, "draft",
                );
              }}
            >
              <Sparkles className="size-4 text-brand-teal" />
            </Button>
            <Button
              render={<Link href={`/advisor/students/${row.original.id}`} />}
              nativeButton={false}
              variant="ghost"
              size="icon-sm"
              title="Open profile"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        ),
      },
    ],
    [setChatOpen],
  );

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getRowId: (row) => row.id,
  });

  const selectedCount = Object.keys(rowSelection).length;
  const selectedNames = STUDENTS.filter((s) => rowSelection[s.id]).map(
    (s) => s.name,
  );
  const activeFilters =
    risks.size + (program !== "all" ? 1 : 0) +
    (gpaBand !== "all" ? 1 : 0) + (lastContact !== "all" ? 1 : 0);

  const clearFilters = () => {
    setRisks(new Set());
    setProgram("all");
    setGpaBand("all");
    setLastContact("all");
    setSearch("");
  };

  const toggleRisk = (lvl: RiskLevel) => {
    setRisks((prev) => {
      const next = new Set(prev);
      if (next.has(lvl)) next.delete(lvl);
      else next.add(lvl);
      return next;
    });
  };

  const handleBulkOutreach = () => {
    if (!selectedCount) return;
    setChatOpen(
      true,
      `Bulk outreach · ${selectedCount} student${selectedCount > 1 ? "s" :""}`, "draft",
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Caseload</h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length} of {STUDENTS.length} students · sorted by risk
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setChatOpen(true, "Caseload overview", "interventions")}
            className="gap-2"
          >
            <Sparkles className="size-3.5 text-brand-teal" />
            Ask AI about my caseload
          </Button>
          <Button
            variant="primary"
            render={<Link href="/advisor/students/import" />}
            nativeButton={false}
            size="sm"
            className="gap-2"
          >
            <UserPlus className="size-3.5" />
            Add students
          </Button>
        </div>
      </header>

      {/* Filter bar */}
      <Card className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-55">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, ID, or program…"
              className="h-9 pl-9"
            />
          </div>

          <Select value={program} onValueChange={(v) => setProgram(v ?? "all")}>
            <SelectTrigger className="h-9 w-52.5">
              <SelectValue placeholder="All programs" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All programs</SelectItem>
              {PROGRAMS.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={gpaBand}
            onValueChange={(v) => setGpaBand(v as GpaBand)}
          >
            <SelectTrigger className="h-9 w-35">
              <SelectValue placeholder="GPA" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any GPA</SelectItem>
              <SelectItem value="<2.0">Below 2.0</SelectItem>
              <SelectItem value="2.0-2.5">2.0 – 2.5</SelectItem>
              <SelectItem value="2.5-3.0">2.5 – 3.0</SelectItem>
              <SelectItem value="3.0+ ">3.0 and above</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={lastContact}
            onValueChange={(v) => setLastContact(v as LastContact)}
          >
            <SelectTrigger className="h-9 w-40">
              <SelectValue placeholder="Last contact" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any time</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This week</SelectItem>
              <SelectItem value="older">Older than a week</SelectItem>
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
            Risk
          </span>
          {RISK_ORDER.map((lvl) => {
            const active = risks.has(lvl);
            return (
              <button suppressHydrationWarning
                key={lvl}
                type="button"
                onClick={() => toggleRisk(lvl)}
                className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-brand-teal bg-brand-teal/10 text-brand-teal"
                    : "border-border bg-card text-muted-foreground hover:border-brand-teal/40",
                )}
              >
                {RISK_FILTER_LABELS[lvl]}
                <span
                  className={cn("rounded-full px-1 text-[10px]",
                    active ? "bg-brand-teal/15" : "bg-muted",
                  )}
                >
                  {STUDENTS.filter((s) => s.riskLevel === lvl).length}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Bulk action bar */}
      {selectedCount > 0 && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-brand-teal/30 bg-brand-teal/8 px-4 py-3">
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-brand-teal">
              {selectedCount} student{selectedCount > 1 ? "s" :""} selected
            </span>
            <span className="line-clamp-1 max-w-md text-[11px] text-muted-foreground">
              {selectedNames.slice(0, 4).join(", ")}
              {selectedNames.length > 4 ? ` +${selectedNames.length - 4} more` :""}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRowSelection({})}
              className="gap-1"
            >
              <X className="size-3.5" />
              Clear
            </Button>
            <Button variant="primary"
              size="sm"
              onClick={handleBulkOutreach}
              className="gap-2"
            >
              <Mail className="size-3.5" />
              Draft outreach for selected
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      <Card className="overflow-hidden p-0">
        <div className="max-h-160 overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-card">
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id} className="hover:bg-transparent">
                  {hg.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    return (
                      <TableHead
                        key={header.id}
                        style={{ width: header.column.getSize() }}
                        onClick={
                          canSort
                            ? header.column.getToggleSortingHandler()
                            : undefined
                        }
                        className={cn("px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
                          canSort && "cursor-pointer select-none hover:text-foreground",
                        )}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-32 text-center text-sm text-muted-foreground"
                  >
                    No students match the current filters.
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    className="cursor-pointer hover:bg-muted/40 data-[state=selected]:bg-brand-teal/8"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="px-4 py-3">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

function SortableHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      {children}
      <ArrowUpDown className="size-3 opacity-50" />
    </span>
  );
}
