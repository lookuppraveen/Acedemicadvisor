"use client";

import { useRef, useState } from "react";
import { FileText, Sparkles, Upload, X } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DocumentType } from "@/lib/mocks/documents";
import { cn } from "@/lib/utils";

interface StagedFile {
  id: string;
  file: File;
  type: DocumentType;
  aiClassified: boolean;
}

const TYPE_OPTIONS: { value: DocumentType; label: string }[] = [
  { value: "transcript", label: "Transcript" },
  { value: "plan", label: "Academic plan" },
  { value: "financial", label: "Financial" },
  { value: "appeal", label: "Appeal" },
  { value: "recommendation", label: "Recommendation" },
  { value: "personal-statement", label: "Personal statement" },
  { value: "registration", label: "Registration" },
  { value: "audit", label: "Degree audit" },
  { value: "syllabus", label: "Syllabus" },
  { value: "other", label: "Other" },
];

function classifyByName(name: string): DocumentType {
  const n = name.toLowerCase();
  if (/transcript|grade/.test(n)) return "transcript";
  if (/plan|map|pathway/.test(n)) return "plan";
  if (/fafsa|finaid|tuition|invoice|bursar/.test(n)) return "financial";
  if (/appeal|petition/.test(n)) return "appeal";
  if (/letter[\s_-]?of[\s_-]?rec|recommend/.test(n)) return "recommendation";
  if (/personal[\s_-]?statement|essay/.test(n)) return "personal-statement";
  if (/register|registration|enroll/.test(n)) return "registration";
  if (/audit|degree[\s_-]?audit/.test(n)) return "audit";
  if (/syllabus/.test(n)) return "syllabus";
  return "other";
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

interface UploadDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentName?: string;
  onUploaded?: (count: number) => void;
}

export function UploadDocumentDialog({
  open,
  onOpenChange,
  studentName,
  onUploaded,
}: UploadDocumentDialogProps) {
  const [staged, setStaged] = useState<StagedFile[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | File[]) => {
    const next: StagedFile[] = Array.from(list).map((file) => ({
      id: `${Date.now()}_${file.name}_${Math.random().toString(36).slice(2, 6)}`,
      file,
      type: classifyByName(file.name),
      aiClassified: true,
    }));
    setStaged((s) => [...s, ...next]);
  };

  const removeFile = (id: string) =>
    setStaged((s) => s.filter((f) => f.id !== id));

  const setType = (id: string, type: DocumentType) =>
    setStaged((s) =>
      s.map((f) => (f.id === id ? { ...f, type, aiClassified: false } : f)),
    );

  const reset = () => setStaged([]);

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const handleUpload = () => {
    const n = staged.length;
    if (n === 0) return;
    toast.success(
      `${n} document${n === 1 ? "" : "s"} queued for AI processing`,
      {
        description: studentName
          ? `Linked to ${studentName}`
          : "Visible to advisors with caseload access",
      },
    );
    onUploaded?.(n);
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="size-4 text-brand-teal" />
            Upload documents
          </DialogTitle>
          <DialogDescription>
            PDF, DOCX, or image files. AI will summarize and classify each one.
            {studentName ? (
              <>
                {" "}
                Linking to{" "}
                <span className="font-medium text-foreground">
                  {studentName}
                </span>
                .
              </>
            ) : null}
          </DialogDescription>
        </DialogHeader>

        <div
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border p-6 text-center transition-colors",
            dragOver && "border-brand-teal bg-brand-teal/8",
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
          }}
        >
          <Upload className="size-6 text-muted-foreground" />
          <p className="text-sm font-medium">
            Drop files here or click to browse
          </p>
          <p className="text-xs text-muted-foreground">Up to 25&nbsp;MB per file</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            className="mt-1"
          >
            Browse files
          </Button>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
            onChange={(e) => {
              if (e.target.files?.length) addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {staged.length > 0 && (
          <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {staged.length} file{staged.length === 1 ? "" : "s"} ready
              </span>
              <button
                type="button"
                onClick={reset}
                className="hover:text-foreground"
              >
                Clear all
              </button>
            </div>
            {staged.map((sf) => (
              <div
                key={sf.id}
                className="flex items-center gap-2 rounded-lg border border-border bg-card p-2"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-foreground">
                  <FileText className="size-4" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-xs font-medium">
                    {sf.file.name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-muted-foreground">
                      {formatSize(sf.file.size)}
                    </span>
                    {sf.aiClassified && (
                      <Badge
                        variant="secondary"
                        className="h-4 gap-0.5 bg-brand-teal/10 px-1.5 text-[10px] text-brand-teal"
                      >
                        <Sparkles className="size-2.5" />
                        Auto
                      </Badge>
                    )}
                  </div>
                </div>
                <Select
                  value={sf.type}
                  onValueChange={(v) =>
                    v && setType(sf.id, v as DocumentType)
                  }
                >
                  <SelectTrigger
                    size="sm"
                    className="h-7 w-32 text-[11px]"
                    aria-label={`Document type for ${sf.file.name}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPE_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Remove ${sf.file.name}`}
                  onClick={() => removeFile(sf.id)}
                >
                  <X className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancel
          </DialogClose>
          <Button
            variant="primary"
            onClick={handleUpload}
            disabled={staged.length === 0}
            className="gap-2"
          >
            <Upload className="size-3.5" />
            {staged.length === 0
              ? "Upload"
              : `Upload ${staged.length} file${staged.length === 1 ? "" : "s"}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
