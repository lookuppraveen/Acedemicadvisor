"use client";

import { use, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Mail,
  PlayCircle,
  Send,
  Sparkles,
  Terminal,
  Wand2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { findTicket } from "@/lib/mocks/tickets";
import { findKb } from "@/lib/mocks/kbArticles";
import { streamMockResponse } from "@/lib/ai/mockStream";
import { useUIStore } from "@/lib/store/uiStore";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const MonacoEditor = dynamic(
  () => import("@monaco-editor/react").then((m) => m.default),
  { ssr: false, loading: () => <EditorSkeleton /> },
);

const SAMPLE_SCRIPTS: Record<string, string> = {
  "T-10491": `# T-10491 — Force fresh SAML assertion + clear SP cookies for {user}
param(
  [Parameter(Mandatory=$true)][string]$Identity
)

# 1. Sign user out of all SSO sessions (Okta admin API)
$oktaApiKey = $env:OKTA_API_KEY
$user = (Invoke-RestMethod -Uri "https://northstar.okta.com/api/v1/users/$Identity" \\
  -Headers @{ Authorization = "SSWS $oktaApiKey" })

Invoke-RestMethod -Method Delete -Uri "https://northstar.okta.com/api/v1/users/$($user.id)/sessions" \\
  -Headers @{ Authorization = "SSWS $oktaApiKey" }

# 2. Reset Canvas LMS SP cookie cache
Invoke-RestMethod -Method Post \\
  -Uri "https://canvas.northstaru.edu/api/v1/users/sis_user_id:$Identity/sso/clear" \\
  -Headers @{ Authorization = "Bearer $env:CANVAS_TOKEN" }

Write-Output "Cleared SAML state for $Identity. Ask user to retry."
# ROLLBACK: not applicable — operation is idempotent.
`,
  "T-10488": `# T-10488 — Rolling restart of secondary MTA after cert rotation
param(
  [Parameter(Mandatory=$true)][string[]]$Hosts
)

foreach ($h in $Hosts) {
  Write-Output "Draining $h…"
  Invoke-Command -ComputerName $h -ScriptBlock { postqueue -p }
  Invoke-Command -ComputerName $h -ScriptBlock { systemctl reload postfix }
  Start-Sleep -Seconds 5
  Write-Output "Restored $h"
}
# ROLLBACK: ssh into each host and \`systemctl restart postfix\` if drain hangs.
`,
  "T-10485": `# T-10485 — Captive-portal recovery flow (chat with user)
# Not a script — this is a guided talk-track.
1. Open Safari/Chrome and visit any HTTP URL (e.g. http://example.com).
2. Accept the captive-portal terms when prompted.
3. Re-launch the VPN client and connect.
`,
};

const DEFAULT_SCRIPT = `# Generated script — review before running.
# Edit, copy, or push to the script library.
Write-Output "Replace me with the AI-suggested fix."
`;

export default function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const ticket = findTicket(id);
  if (!ticket) notFound();

  const setChatOpen = useUIStore((s) => s.setChatOpen);
  const [showEditor, setShowEditor] = useState(false);
  const [script, setScript] = useState<string>(SAMPLE_SCRIPTS[id] ?? DEFAULT_SCRIPT);
  const [generating, setGenerating] = useState(false);
  const [reply, setReply] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const handleGenerate = async () => {
    if (generating) return;
    setShowEditor(true);
    setScript("");
    setGenerating(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    await streamMockResponse(
      SAMPLE_SCRIPTS[id] ?? DEFAULT_SCRIPT,
      (token) => setScript((prev) => prev + token),
      { signal: ctrl.signal, thinkingMs: 250 },
    );
    setGenerating(false);
  };

  const handleSendReply = () => {
    toast.success("Reply queued (mock)", {
      description: `${ticket.id} · response sent to ${ticket.requesterEmail}`,
    });
    setReply("");
  };

  const articles = ticket.ai.kbArticleIds
    .map((id) => findKb(id))
    .filter(Boolean);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/it/tickets"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand-teal"
      >
        <ArrowLeft className="size-4" />
        Back to queue
      </Link>

      {/* Header */}
      <Card className="flex flex-col gap-4 p-5">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-mono tabular-nums text-muted-foreground">
              {ticket.id}
            </span>
            <h1 className="text-2xl font-semibold tracking-tight">{ticket.subject}</h1>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>{ticket.requester}</span>
              <Separator orientation="vertical" className="h-3" />
              <span>{ticket.requesterEmail}</span>
              <Separator orientation="vertical" className="h-3" />
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" />
                {ticket.remainingHours <= 0
                  ? `${Math.abs(ticket.remainingHours).toFixed(1)}h overdue`
                  : `${ticket.remainingHours.toFixed(1)}h left`}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="bg-muted">
              {ticket.priority}
            </Badge>
            <Badge variant="secondary" className="bg-muted capitalize">
              {ticket.status}
            </Badge>
            <Badge variant="secondary" className="bg-muted">
              {ticket.category}
            </Badge>
          </div>
        </header>

        <p className="text-sm leading-relaxed text-foreground/85">{ticket.body}</p>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-5">
          {/* AI Suggestion */}
          <Card className="flex flex-col gap-3 border-brand-yellow/40 bg-brand-yellow/15 p-5">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-xl bg-brand-ink text-brand-yellow">
                  <Sparkles className="size-4" strokeWidth={1.75} />
                </span>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand-ink/70">
                    AI suggested resolution
                  </span>
                  <span className="text-xs text-brand-ink/65">
                    {(ticket.ai.confidence * 100).toFixed(0)}% confidence · model v3.4
                  </span>
                </div>
              </div>
            </header>
            <p className="text-sm leading-relaxed text-brand-ink">
              <span className="font-semibold">Resolution:</span> {ticket.ai.resolution}
            </p>
            <p className="text-sm leading-relaxed text-brand-ink/85">
              <span className="font-semibold">Why:</span> {ticket.ai.rationale}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="primary"
                onClick={handleGenerate}
                disabled={generating}
                className="gap-2"
              >
                <Wand2 className="size-4 text-brand-yellow" />
                {generating ? "Generating…" : "Generate fix script"}
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  setChatOpen(true, `${ticket.id} · ${ticket.subject}`, "user-reply")
                }
                className="gap-2"
              >
                <Sparkles className="size-3.5 text-brand-teal" />
                Draft user reply
              </Button>
            </div>
          </Card>

          {/* Monaco editor */}
          {showEditor && (
            <Card className="flex flex-col gap-3 overflow-hidden p-0">
              <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="grid size-7 place-items-center rounded-md bg-brand-ink text-brand-yellow">
                    <Terminal className="size-3.5" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">Fix script · PowerShell</span>
                    <span className="text-[11px] text-muted-foreground">
                      AI-generated · review before running
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="secondary"
                    className={cn(
                      "gap-1.5",
                      generating
                        ? "bg-brand-yellow/30 text-brand-ink"
                        : "bg-brand-teal/12 text-brand-teal",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        generating
                          ? "animate-pulse bg-brand-ink"
                          : "bg-brand-teal",
                      )}
                    />
                    {generating ? "streaming" : "ready"}
                  </Badge>
                </div>
              </header>
              <MonacoEditor
                height="380px"
                defaultLanguage="powershell"
                language="powershell"
                value={script}
                onChange={(v) => setScript(v ?? "")}
                theme="vs-dark"
                options={{
                  fontSize: 12.5,
                  minimap: { enabled: false },
                  lineNumbers: "on",
                  wordWrap: "on",
                  scrollBeyondLastLine: false,
                  padding: { top: 12, bottom: 12 },
                  fontFamily: "ui-monospace, SFMono-Regular, monospace",
                }}
              />
              <footer className="flex items-center justify-between gap-2 border-t border-border px-4 py-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => navigator.clipboard.writeText(script)}
                >
                  Copy
                </Button>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Check className="size-3.5" />
                    Save to library
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => toast.info("Script run requires a vetted target host (mock)")}
                    className="gap-1.5 bg-brand-teal text-white hover:bg-brand-teal/90"
                  >
                    <PlayCircle className="size-3.5" />
                    Run
                  </Button>
                </div>
              </footer>
            </Card>
          )}

          {/* Reply */}
          <Card className="flex flex-col gap-3 p-5">
            <header>
              <h3 className="text-sm font-semibold">Reply to requester</h3>
              <p className="text-xs text-muted-foreground">
                Friendly, jargon-free. AI can draft an opener for you.
              </p>
            </header>
            <Textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={5}
              placeholder={`Hi ${ticket.requester.split(" ")[0]}, thanks for the report…`}
              className="text-sm leading-relaxed"
            />
            <div className="flex items-center justify-between gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() =>
                  setChatOpen(true, `${ticket.id} · ${ticket.subject}`, "user-reply")
                }
              >
                <Sparkles className="size-3.5 text-brand-teal" />
                Draft with AI
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSendReply}
                disabled={!reply.trim()}
                className="gap-2"
              >
                <Send className="size-3.5" />
                Send reply
              </Button>
            </div>
          </Card>

          {/* Conversation */}
          <Card className="flex flex-col gap-3 p-5">
            <header>
              <h3 className="text-sm font-semibold">Conversation</h3>
            </header>
            <ol className="flex flex-col gap-3">
              {ticket.replies.map((r, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 rounded-lg border border-border bg-card p-3"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold">
                    {r.author === "AI co-pilot" ? (
                      <Sparkles className="size-3.5 text-brand-teal" />
                    ) : (
                      r.author.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
                    )}
                  </span>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-medium">{r.author}</span>
                      <span className="text-[11px] text-muted-foreground">
                        {new Date(r.ts).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/85">{r.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        {/* Side: KB articles */}
        <aside className="flex flex-col gap-5">
          <Card className="flex flex-col gap-3 p-5">
            <header className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-brand-teal/12 text-brand-teal">
                <BookOpen className="size-4" />
              </span>
              <div>
                <h3 className="text-sm font-semibold">Linked KB articles</h3>
                <p className="text-[11px] text-muted-foreground">
                  AI-suggested · ranked by relevance
                </p>
              </div>
            </header>
            <ul className="flex flex-col gap-2">
              {articles.map((a) => (
                <li key={a!.id}>
                  <Link
                    href={`/it/knowledge#${a!.id}`}
                    className="flex flex-col gap-1 rounded-lg border border-border bg-card p-3 transition-colors hover:border-brand-teal/40 hover:bg-muted"
                  >
                    <span className="text-sm font-medium">{a!.title}</span>
                    <span className="line-clamp-2 text-xs text-muted-foreground">
                      {a!.excerpt}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70">
                      {a!.category} · {a!.views} views
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <header>
              <h3 className="text-sm font-semibold">Quick actions</h3>
            </header>
            <Button variant="outline" className="justify-start gap-2">
              <Mail className="size-4" />
              Loop in requester&rsquo;s manager
            </Button>
            <Button variant="outline" className="justify-start gap-2">
              <CheckCircle2 className="size-4" />
              Mark as resolved
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function EditorSkeleton() {
  return (
    <div className="flex h-[380px] items-center justify-center bg-brand-ink text-brand-yellow">
      <div className="flex flex-col items-center gap-2 text-xs">
        <Terminal className="size-5" />
        Loading editor…
      </div>
    </div>
  );
}
