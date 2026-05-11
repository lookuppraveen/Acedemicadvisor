"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleSlash,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  PenLine,
  Plug,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { PROGRAMS } from "@/lib/mocks/programs";
import { cn } from "@/lib/utils";

export default function ImportStudentsPage() {
  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/advisor/students"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand-teal"
      >
        <ArrowLeft className="size-4" />
        Back to caseload
      </Link>

      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Add students</h1>
        <p className="text-sm text-muted-foreground">
          Three ways to bring records into the workspace — pick what fits your team.
        </p>
      </header>

      <Tabs defaultValue="upload" className="flex flex-col gap-5">
        <TabsList className="self-start">
          <TabsTrigger value="upload" className="gap-2">
            <FileSpreadsheet className="size-3.5" />
            Upload CSV / Excel
          </TabsTrigger>
          <TabsTrigger value="sis" className="gap-2">
            <Plug className="size-3.5" />
            Connect SIS
          </TabsTrigger>
          <TabsTrigger value="manual" className="gap-2">
            <PenLine className="size-3.5" />
            Add manually
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload">
          <UploadTab />
        </TabsContent>
        <TabsContent value="sis">
          <SisTab />
        </TabsContent>
        <TabsContent value="manual">
          <ManualTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*                             UPLOAD CSV / XLSX                          */
/* ---------------------------------------------------------------------- */

const REQUIRED_FIELDS = ["name", "email", "sis_id", "program", "year", "gpa",
] as const;

type ParsedRow = Record<string, string>;

const SAMPLE_CSV = `name,email,sis_id,program,year,gpa,advisor,next_action
Jordan Hayes,jordan.hayes@northstaru.edu,S-20440,Computer Science,2,3.4,Maria Reyes,Confirm fall registration
Reema Saad,reema.saad@northstaru.edu,S-20441,Nursing,3,3.6,Elena Volkov,Capstone site selection
Liam Becker,liam.becker@northstaru.edu,S-20442,Mechanical Engineering,1,2.8,Daniel Park,Transfer-credit audit
Marisol Pena,marisol.pena@northstaru.edu,S-20443,Public Health,4,3.7,Maria Reyes,Final transcript review
Theo Ferguson,theo.ferguson@northstaru.edu,S-20444,Mathematics,3,2.2,Marcus Cohen,Probation conversation`;

function parseCsv(text: string): { headers: string[]; rows: ParsedRow[] } {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return { headers: [], rows: [] };
  const headers = lines[0].split(", ").map((h) => h.trim());
  const rows = lines.slice(1).map((line) => {
    const cells = line.split(", ").map((c) => c.trim());
    const row: ParsedRow = {};
    headers.forEach((h, i) => (row[h] = cells[i] ?? ""));
    return row;
  });
  return { headers, rows };
}

function UploadTab() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsed, setParsed] = useState<{ headers: string[]; rows: ParsedRow[] } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [importing, setImporting] = useState(false);

  const ingest = async (file: File) => {
    const text = await file.text();
    const result = parseCsv(text);
    setFileName(file.name);
    setParsed(result);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void ingest(file);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void ingest(file);
  };

  const useSample = () => {
    const result = parseCsv(SAMPLE_CSV);
    setFileName("northstar-students-sample.csv");
    setParsed(result);
  };

  const downloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download ="ai-advising-student-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setFileName(null);
    setParsed(null);
    if (inputRef.current) inputRef.current.value ="";
  };

  const handleImport = async () => {
    if (!parsed) return;
    setImporting(true);
    await new Promise((r) => setTimeout(r, 900));
    toast.success(`Imported ${parsed.rows.length} students`, {
      description: `${fileName} · risk scores will compute on the next nightly job.`,
    });
    setImporting(false);
    setTimeout(() => router.push("/advisor/students"), 300);
  };

  // Detect required-field coverage
  const detected = useMemo(() => {
    if (!parsed) return null;
    return REQUIRED_FIELDS.map((f) => ({
      field: f,
      matched:
        parsed.headers.includes(f) ||
        parsed.headers.includes(f.replace("_", "")) ||
        parsed.headers.includes(f.toUpperCase()),
    }));
  }, [parsed]);

  const allMatched = detected?.every((d) => d.matched) ?? false;
  const previewRows = parsed?.rows.slice(0, 5) ?? [];

  return (
    <div className="flex flex-col gap-5">
      {!parsed ? (
        <Card
          className={cn("flex flex-col items-center gap-4 border-2 border-dashed bg-muted/20 p-10 text-center transition-colors",
            dragOver && "border-brand-teal bg-brand-teal/8",
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          <span className="grid size-14 place-items-center rounded-full bg-brand-teal/12 text-brand-teal">
            <Upload className="size-6" strokeWidth={1.75} />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold">Drop your CSV here</h3>
            <p className="max-w-md text-sm text-muted-foreground">
              Drag and drop a CSV file, or click to browse. Excel users — save as
              CSV first (File → Save As → CSV UTF-8).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              onClick={() => inputRef.current?.click()}
              className="gap-2"
            >
              <FileSpreadsheet className="size-4" />
              Choose file
            </Button>
            <Button variant="outline" onClick={useSample} className="gap-2">
              <Sparkles className="size-3.5 text-brand-teal" />
              Use sample data
            </Button>
            <Button variant="ghost" onClick={downloadTemplate} className="gap-2">
              <Download className="size-3.5" />
              Download template
            </Button>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={handleFileInput}
          />
          <p className="text-[11px] text-muted-foreground">
            Required columns: name, email, sis_id, program, year, gpa
          </p>
        </Card>
      ) : (
        <>
          <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-lg bg-brand-teal/12 text-brand-teal">
                <FileSpreadsheet className="size-5" />
              </span>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">{fileName}</span>
                <span className="text-xs text-muted-foreground">
                  {parsed.rows.length} rows · {parsed.headers.length} columns
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={reset}
                className="gap-1.5 text-muted-foreground"
              >
                <X className="size-3.5" />
                Replace file
              </Button>
            </div>
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <header>
              <h3 className="text-sm font-semibold">Field mapping</h3>
              <p className="text-xs text-muted-foreground">
                Required student fields auto-mapped from your column headers.
              </p>
            </header>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {detected?.map((d) => (
                <li
                  key={d.field}
                  className={cn("flex items-center gap-2 rounded-lg border px-3 py-2 text-sm",
                    d.matched
                      ? "border-brand-teal/30 bg-brand-teal/8"
                      : "border-destructive/30 bg-destructive/5",
                  )}
                >
                  {d.matched ? (
                    <CheckCircle2 className="size-4 text-brand-teal" />
                  ) : (
                    <CircleSlash className="size-4 text-destructive" />
                  )}
                  <span className="font-mono text-xs">{d.field}</span>
                  <span
                    className={cn("ml-auto text-[11px]",
                      d.matched ? "text-brand-teal" : "text-destructive",
                    )}
                  >
                    {d.matched ? "matched" : "missing"}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="flex flex-col gap-3 overflow-hidden p-0">
            <header className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold">Preview</h3>
                <p className="text-xs text-muted-foreground">
                  First {previewRows.length} of {parsed.rows.length} rows
                </p>
              </div>
              <Badge
                variant="secondary"
                className={cn(
                  allMatched
                    ? "bg-brand-teal/12 text-brand-teal"
                    : "bg-amber-500/10 text-amber-700",
                )}
              >
                {allMatched ? "Ready to import" : "Needs review"}
              </Badge>
            </header>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    {parsed.headers.map((h) => (
                      <TableHead
                        key={h}
                        className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                      >
                        {h}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {previewRows.map((row, i) => (
                    <TableRow key={i} className="hover:bg-muted/40">
                      {parsed.headers.map((h) => (
                        <TableCell key={h} className="px-4 py-2.5 text-sm">
                          {row[h] || (
                            <span className="text-muted-foreground/60">—</span>
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <div className="text-xs text-muted-foreground">
              <Sparkles className="mr-1 inline size-3 text-brand-teal" />
              AI will compute risk scores and suggest next actions after import.
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={reset}>
                Cancel
              </Button>
              <Button variant="primary"
                onClick={handleImport}
                disabled={importing}
                className="gap-2"
              >
                {importing ? (
                  <>
                    <RefreshCw className="size-4 animate-spin" />
                    Importing…
                  </>
                ) : (
                  <>
                    <UserPlus className="size-4" />
                    Import {parsed.rows.length} students
                  </>
                )}
              </Button>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*                            CONNECT SIS PROVIDER                        */
/* ---------------------------------------------------------------------- */

interface SisProvider {
  id: string;
  name: string;
  vendor: string;
  description: string;
  status: "connected" |"available";
  lastSync?: string;
  available: number;
  recommended?: boolean;
}

const SIS_PROVIDERS: SisProvider[] = [
  {
    id: "banner",
    name: "Ellucian Banner",
    vendor: "Ellucian",
    description: "Most U.S. four-year institutions. Nightly ETL plus webhook on changes.",
    status: "connected",
    lastSync: "2 minutes ago",
    available: 12_840,
    recommended: true,
  },
  {
    id: "workday",
    name: "Workday Student",
    vendor: "Workday",
    description: "Cloud-native SIS with strong finance alignment. SCIM provisioning supported.",
    status: "available",
    available: 0,
  },
  {
    id: "peoplesoft",
    name: "Oracle PeopleSoft Campus",
    vendor: "Oracle",
    description: "Legacy SIS for large public systems. Read-only ETL via Oracle Integration Cloud.",
    status: "available",
    available: 0,
  },
  {
    id: "colleague",
    name: "Ellucian Colleague",
    vendor: "Ellucian",
    description: "Common at community colleges. Same Ellucian Ethos integration layer as Banner.",
    status: "available",
    available: 0,
  },
];

function SisTab() {
  const router = useRouter();
  const [selected, setSelected] = useState<string>("banner");
  const [scope, setScope] = useState<string>("active");
  const [syncing, setSyncing] = useState(false);

  const provider = SIS_PROVIDERS.find((p) => p.id === selected) ?? SIS_PROVIDERS[0];

  const handleSync = async () => {
    setSyncing(true);
    await new Promise((r) => setTimeout(r, 1200));
    toast.success(`Synced from ${provider.name}`, {
      description: `${provider.available.toLocaleString()} records · ${scope === "active" ? "active students" : scope === "advisees" ? "your advisees" : "all records"}`,
    });
    setSyncing(false);
    setTimeout(() => router.push("/advisor/students"), 400);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Provider selector */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {SIS_PROVIDERS.map((p) => {
          const active = p.id === selected;
          const isConnected = p.status === "connected";
          return (
            <button suppressHydrationWarning
              key={p.id}
              type="button"
              onClick={() => setSelected(p.id)}
              className={cn("flex items-start gap-3 rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5",
                active
                  ? "border-brand-teal bg-brand-teal/8 ring-2 ring-brand-teal/15"
                  : "border-border bg-card hover:border-brand-teal/40",
              )}
            >
              <span
                className={cn("grid size-10 shrink-0 place-items-center rounded-lg",
                  isConnected
                    ? "bg-brand-teal/12 text-brand-teal"
                    : "bg-muted text-foreground",
                )}
              >
                <Database className="size-5" strokeWidth={1.75} />
              </span>
              <div className="flex flex-1 flex-col gap-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold">{p.name}</span>
                  {p.recommended && (
                    <Badge
                      variant="secondary"
                      className="bg-brand-yellow/30 text-brand-ink"
                    >
                      Recommended
                    </Badge>
                  )}
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {p.vendor}
                </span>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {p.description}
                </p>
              </div>
              <span
                className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                  isConnected
                    ? "bg-brand-teal/12 text-brand-teal"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {isConnected ? (
                  <>
                    <CheckCircle2 className="size-3" />
                    Connected
                  </>
                ) : ("Available"
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Detail panel */}
      <Card className="flex flex-col gap-4 p-5">
        <header className="flex flex-col gap-1">
          <h3 className="text-base font-semibold">{provider.name}</h3>
          <p className="text-sm text-muted-foreground">
            {provider.status === "connected"
              ? `Last sync ${provider.lastSync}. ${provider.available.toLocaleString()} student records available.`
              : "Configure the connection in the Admin → Integrations panel, then return here to sync."}
          </p>
        </header>

        {provider.status === "connected" ? (
          <>
            <Separator />
            <div className="flex flex-col gap-3">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Sync scope
              </Label>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                {[
                  {
                    id: "advisees",
                    title: "My advisees",
                    body: "Only students assigned to you in the SIS.",
                    count: 32,
                  },
                  {
                    id: "active",
                    title: "All active students",
                    body: "Students currently enrolled this term.",
                    count: 4_120,
                  },
                  {
                    id: "all",
                    title: "Everything",
                    body: "Includes inactive, alumni, and applicants.",
                    count: 12_840,
                  },
                ].map((s) => {
                  const active = scope === s.id;
                  return (
                    <button suppressHydrationWarning
                      key={s.id}
                      type="button"
                      onClick={() => setScope(s.id)}
                      className={cn("flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors",
                        active
                          ? "border-brand-teal bg-brand-teal/8 ring-2 ring-brand-teal/15"
                          : "border-border bg-card hover:border-brand-teal/40",
                      )}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="text-sm font-semibold">{s.title}</span>
                        <Badge variant="secondary" className="bg-muted">
                          {s.count.toLocaleString()}
                        </Badge>
                      </div>
                      <span className="text-[11px] text-muted-foreground">
                        {s.body}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Separator />

            <Card className="flex items-start gap-3 bg-muted/40 p-4">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-brand-teal" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground">FERPA-aligned:</span>{""}
                only fields whitelisted in your tenant&apos;s data-dictionary are
                pulled. PII is encrypted at rest and audit-logged.
              </p>
            </Card>

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <div className="text-xs text-muted-foreground">
                Sync runs in the background. You&apos;ll see new students appear in
                the caseload as they import.
              </div>
              <Button variant="primary"
                onClick={handleSync}
                disabled={syncing}
                className="gap-2"
              >
                {syncing ? (
                  <>
                    <RefreshCw className="size-4 animate-spin" />
                    Syncing…
                  </>
                ) : (
                  <>
                    <RefreshCw className="size-4" />
                    Sync now
                  </>
                )}
              </Button>
            </footer>
          </>
        ) : (
          <Card className="flex items-start gap-3 border-dashed bg-muted/30 p-5">
            <Plug className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <div className="flex flex-1 flex-col gap-2">
              <p className="text-sm">
                <span className="font-semibold">{provider.name}</span> isn&apos;t
                wired up yet. An admin needs to add credentials and configure the
                field mapping.
              </p>
              <Button
                render={<Link href="/admin/integrations" />}
                nativeButton={false}
                size="sm"
                variant="outline"
                className="w-fit gap-2"
              >
                <ExternalLink className="size-3.5" />
                Open Admin → Integrations
              </Button>
            </div>
          </Card>
        )}
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*                              MANUAL ENTRY                              */
/* ---------------------------------------------------------------------- */

interface DraftStudent {
  id: string;
  name: string;
  email: string;
  sisId: string;
  program: string;
  year: string;
  gpa: string;
  riskLevel: string;
  advisor: string;
  nextAction: string;
  riskFactors: string;
}

const ADVISORS = ["Maria Reyes", "Daniel Park", "Elena Volkov", "Marcus Cohen"];

const newDraft = (): DraftStudent => ({
  id: Math.random().toString(36).slice(2, 9),
  name: "",
  email: "",
  sisId: "",
  program: "",
  year: "1",
  gpa: "",
  riskLevel: "low",
  advisor: ADVISORS[0],
  nextAction: "",
  riskFactors: "",
});

function ManualTab() {
  const router = useRouter();
  const [drafts, setDrafts] = useState<DraftStudent[]>([newDraft()]);
  const [submitting, setSubmitting] = useState(false);

  const update = (id: string, patch: Partial<DraftStudent>) => {
    setDrafts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    );
  };

  const addAnother = () => {
    setDrafts((prev) => [...prev, newDraft()]);
  };

  const removeDraft = (id: string) => {
    setDrafts((prev) => (prev.length > 1 ? prev.filter((d) => d.id !== id) : prev));
  };

  const valid = (d: DraftStudent) =>
    d.name.trim() && d.email.trim() && d.program && d.gpa.trim();

  const allValid = drafts.every(valid);
  const completeCount = drafts.filter(valid).length;

  const handleSubmit = async () => {
    if (!allValid) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 700));
    toast.success(
      `Added ${drafts.length} student${drafts.length > 1 ? "s" :""}`,
      { description: "Risk score will compute on the next nightly job." },
    );
    setSubmitting(false);
    setTimeout(() => router.push("/advisor/students"), 300);
  };

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex items-start gap-3 bg-muted/30 p-4">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-brand-teal" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Use this for one-off additions — transfers, late starts, or audit
          students. For bulk uploads or roster syncs, prefer{""}
          <span className="font-medium text-foreground">CSV upload</span> or the{""}
          <span className="font-medium text-foreground">SIS connector</span>.
        </p>
      </Card>

      <ol className="flex flex-col gap-4">
        {drafts.map((d, idx) => (
          <Card key={d.id} className="flex flex-col gap-4 p-5">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-lg bg-brand-teal/12 text-brand-teal text-xs font-semibold">
                  {idx + 1}
                </span>
                <span className="text-sm font-semibold">
                  {d.name || `Student ${idx + 1}`}
                </span>
                {valid(d) && (
                  <Badge
                    variant="secondary"
                    className="gap-1 bg-brand-teal/12 text-brand-teal"
                  >
                    <CheckCircle2 className="size-3" />
                    Ready
                  </Badge>
                )}
              </div>
              {drafts.length > 1 && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => removeDraft(d.id)}
                  aria-label={`Remove student ${idx + 1}`}
                  className="text-muted-foreground"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              )}
            </header>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field
                label="Full name"
                required
                value={d.name}
                onChange={(v) => update(d.id, { name: v })}
                placeholder="Maria Chen"
              />
              <Field
                label="Email"
                required
                type="email"
                value={d.email}
                onChange={(v) => update(d.id, { email: v })}
                placeholder="maria.chen@northstaru.edu"
              />
              <Field
                label="SIS ID"
                value={d.sisId}
                onChange={(v) => update(d.id, { sisId: v })}
                placeholder="S-20445 (auto-generated if blank)"
              />
              <FieldSelect
                label="Program"
                required
                value={d.program}
                onChange={(v) => update(d.id, { program: v })}
                placeholder="Choose a program"
                options={PROGRAMS.map((p) => ({ value: p, label: p }))}
              />
              <FieldSelect
                label="Year"
                value={d.year}
                onChange={(v) => update(d.id, { year: v })}
                options={[
                  { value: "1", label: "Year 1 — Freshman" },
                  { value: "2", label: "Year 2 — Sophomore" },
                  { value: "3", label: "Year 3 — Junior" },
                  { value: "4", label: "Year 4 — Senior" },
                ]}
              />
              <Field
                label="GPA"
                required
                type="number"
                value={d.gpa}
                onChange={(v) => update(d.id, { gpa: v })}
                placeholder="3.40"
              />
              <FieldSelect
                label="Risk level (initial)"
                value={d.riskLevel}
                onChange={(v) => update(d.id, { riskLevel: v })}
                options={[
                  { value: "low", label: "Low" },
                  { value: "medium", label: "Medium" },
                  { value: "high", label: "High" },
                  { value: "critical", label: "Critical" },
                ]}
              />
              <FieldSelect
                label="Advisor"
                value={d.advisor}
                onChange={(v) => update(d.id, { advisor: v })}
                options={ADVISORS.map((a) => ({ value: a, label: a }))}
              />
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label>Next action</Label>
                <Input
                  value={d.nextAction}
                  onChange={(e) => update(d.id, { nextAction: e.target.value })}
                  placeholder="e.g. Schedule mid-term check-in"
                  className="h-10"
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label>Risk factors</Label>
                <Textarea
                  rows={2}
                  value={d.riskFactors}
                  onChange={(e) => update(d.id, { riskFactors: e.target.value })}
                  placeholder="One per line, or comma-separated. AI will rephrase + score."
                />
                <p className="text-[11px] text-muted-foreground">
                  Optional. The AI will refine these into the model&apos;s factor
                  vector overnight.
                </p>
              </div>
            </div>
          </Card>
        ))}
      </ol>

      <Button
        variant="outline"
        onClick={addAnother}
        className="w-fit gap-2"
      >
        <Plus className="size-4" />
        Add another student
      </Button>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <div className="text-xs text-muted-foreground">
          {completeCount} of {drafts.length} ready to save
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => router.push("/advisor/students")}>
            Cancel
          </Button>
          <Button variant="primary"
            onClick={handleSubmit}
            disabled={!allValid || submitting}
            className="gap-2"
          >
            {submitting ? (
              <>
                <RefreshCw className="size-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <UserPlus className="size-4" />
                Save {drafts.length} student{drafts.length > 1 ? "s" :""}
                <ArrowRight className="size-3.5" />
              </>
            )}
          </Button>
        </div>
      </footer>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type ="text",
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </Label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type={type}
        placeholder={placeholder}
        className="h-10"
      />
    </div>
  );
}

function FieldSelect({
  label,
  value,
  onChange,
  options,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </Label>
      <Select value={value} onValueChange={(v) => onChange(v ?? "")}>
        <SelectTrigger className="h-10">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
