"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Send, Sparkles, RotateCcw, Paperclip } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AIMessage } from "./AIMessage";
import { PromptPill } from "./PromptPill";
import { useUIStore } from "@/lib/store/uiStore";
import { usePersona } from "@/lib/persona/PersonaProvider";
import { useChatStore } from "@/lib/store/chatStore";
import { BUILTIN_PROMPTS } from "@/lib/mocks/aiPrompts";
import { pickResponse, freeformResponse } from "@/lib/mocks/aiResponses";
import { streamMockResponse } from "@/lib/ai/mockStream";

export function AIChatDrawer() {
  const { chatOpen, chatContext, setChatOpen, consumePendingPrompt } = useUIStore();
  const { persona } = usePersona();
  const {
    sessions,
    activeSessionId,
    ensureSession,
    appendUserMessage,
    beginAssistantMessage,
    appendAssistantToken,
    completeAssistantMessage,
    reset,
  } = useChatStore();

  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Ensure session exists for current context.
  useEffect(() => {
    if (chatOpen && chatContext) ensureSession(chatContext);
  }, [chatOpen, chatContext, ensureSession]);

  const session = activeSessionId ? sessions[activeSessionId] : null;
  const messages = useMemo(() => session?.messages ?? [], [session?.messages]);

  const handleSend = useCallback(
    async (text: string, promptId: string | null = null) => {
      const trimmed = text.trim();
      if (!trimmed || streaming || !session) return;
      const sid = session.id;
      appendUserMessage(sid, trimmed);
      setInput("");
      setStreaming(true);
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const messageId = beginAssistantMessage(sid);

      const response = promptId
        ? pickResponse(persona.id, promptId)
        : freeformResponse(trimmed);

      await streamMockResponse(
        response.body,
        (token) => appendAssistantToken(sid, messageId, token),
        { signal: ctrl.signal },
      );
      completeAssistantMessage(sid, messageId, response.citations);
      setStreaming(false);
      abortRef.current = null;
    },
    [
      streaming,
      session,
      appendUserMessage,
      beginAssistantMessage,
      appendAssistantToken,
      completeAssistantMessage,
      persona.id,
    ],
  );

  // Auto-fire pending prompt when drawer opens with one. This is an
  // external-event sync (user action elsewhere set the pending prompt), which
  // is the legitimate case for state in an effect.
  useEffect(() => {
    if (!chatOpen || !session) return;
    const pid = consumePendingPrompt();
    if (!pid) return;
    const found = BUILTIN_PROMPTS[persona.id].find((p) => p.id === pid);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (found) handleSend(found.prompt, pid);
  }, [chatOpen, session, consumePendingPrompt, persona.id, handleSend]);

  // Auto-scroll to bottom on every render tick where messages mutate
  // (including token-by-token streaming).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // requestAnimationFrame ensures DOM has painted the new tokens before we measure.
    const id = requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight;
    });
    return () => cancelAnimationFrame(id);
  }, [messages]);

  const stopStreaming = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  };

  const handlePromptPill = (id: string, prompt: string) => {
    void handleSend(prompt, id);
  };

  const handleClear = () => {
    if (session) reset(session.id);
  };

  return (
    <Sheet
      open={chatOpen}
      onOpenChange={(o) => {
        if (!o) stopStreaming();
        setChatOpen(o);
      }}
    >
      <SheetContent
        side="right"
        className="flex h-full w-full flex-col gap-0 p-0 sm:max-w-130"
      >
        <SheetHeader className="shrink-0 border-b border-border bg-muted/40 px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-brand-ink text-brand-yellow shadow-sm">
                <Sparkles className="size-4" strokeWidth={1.75} />
              </span>
              <div className="flex flex-col">
                <SheetTitle className="text-base">AI Co-pilot</SheetTitle>
                <SheetDescription className="text-xs">
                  {persona.label} workspace · responses are mock-streamed
                </SheetDescription>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleClear}
              className="text-muted-foreground"
              disabled={!messages.length || streaming}
              title="Clear conversation"
              aria-label="Clear conversation"
            >
              <RotateCcw className="size-3.5" />
            </Button>
          </div>
          {chatContext && (
            <Badge
              variant="secondary"
              className="mt-3 w-fit gap-1 bg-brand-teal/12 text-brand-teal hover:bg-brand-teal/15"
            >
              <span className="size-1.5 rounded-full bg-brand-teal" />
              Context · {chatContext}
            </Badge>
          )}
        </SheetHeader>

        <div
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain"
        >
          <div className="flex flex-col gap-5 px-5 py-5">
            {messages.length === 0 ? (
              <EmptyState personaLabel={persona.label} />
            ) : (
              messages.map((m) => <AIMessage key={m.id} message={m} />)
            )}
          </div>
        </div>

        <div className="shrink-0 border-t border-border bg-muted/30 px-5 pt-3 pb-4">
          <div className="mb-3 flex flex-nowrap gap-1.5 overflow-x-auto pb-1">
            {BUILTIN_PROMPTS[persona.id].map((p) => (
              <PromptPill
                key={p.id}
                label={p.label}
                icon={p.icon}
                onClick={() => handlePromptPill(p.id, p.prompt)}
                disabled={streaming}
              />
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend(input);
            }}
            className="flex items-end gap-2 rounded-xl border border-border bg-card p-2 shadow-sm focus-within:border-brand-teal/50 focus-within:ring-2 focus-within:ring-brand-teal/20"
          >
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              title="Attach a document"
              aria-label="Attach a document"
            >
              <Paperclip className="size-4" />
            </Button>
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend(input);
                }
              }}
              placeholder={`Ask the ${persona.shortLabel} co-pilot…`}
              rows={1}
              className="min-h-9 resize-none border-0 bg-transparent px-0 py-1 text-sm shadow-none focus-visible:border-0 focus-visible:ring-0"
            />
            {streaming ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={stopStreaming}
                className="shrink-0"
              >
                Stop
              </Button>
            ) : (
              <Button variant="primary"
                type="submit"
                size="sm"
                disabled={!input.trim()}
                className="shrink-0 gap-1.5"
              >
                <Send className="size-3.5" />
                Send
              </Button>
            )}
          </form>
          <p className="mt-2 text-[11px] text-muted-foreground">
            AI-drafted, human-reviewed. Citations link to source documents and policies.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function EmptyState({ personaLabel }: { personaLabel: string }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-brand-yellow/30 text-brand-ink">
        <Sparkles className="size-5" strokeWidth={1.75} />
      </span>
      <h3 className="text-base font-semibold">Ready when you are.</h3>
      <p className="max-w-xs text-sm text-muted-foreground">
        Pick a built-in prompt below — they&rsquo;re scoped to your{""}
        <span className="font-medium text-foreground">{personaLabel}</span> workspace —
        or type your own.
      </p>
    </div>
  );
}
