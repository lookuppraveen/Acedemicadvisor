"use client";

import ReactMarkdown from "react-markdown";
import { Sparkles } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { ChatMessage } from "@/lib/store/chatStore";
import { usePersona } from "@/lib/persona/PersonaProvider";

export function AIMessage({ message }: { message: ChatMessage }) {
  const { user } = usePersona();

  if (message.role === "user") {
    return (
      <div className="flex items-start justify-end gap-3">
        <div className="max-w-[88%] rounded-2xl rounded-tr-md bg-brand-ink px-4 py-2.5 text-sm leading-relaxed text-white shadow-sm">
          {message.body}
        </div>
        <Avatar className="size-7 shrink-0">
          <AvatarFallback className="bg-brand-teal/15 text-brand-teal text-[11px] font-semibold">
            {user.initials}
          </AvatarFallback>
        </Avatar>
      </div>
    );
  }

  const showThinking = message.status === "streaming" && message.body.length === 0;

  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-brand-ink text-brand-yellow shadow-sm">
        <Sparkles className="size-3.5" strokeWidth={1.75} />
      </span>
      <div className="flex max-w-[88%] flex-1 flex-col gap-2">
        {showThinking ? (
          <ThinkingDots />
        ) : (
          <div className="ai-md text-sm text-foreground">
            <ReactMarkdown>{message.body}</ReactMarkdown>
            {message.status === "streaming" && (
              <span className="ml-0.5 inline-block h-3.5 w-0.5 animate-pulse bg-brand-teal align-text-bottom" />
            )}
          </div>
        )}
        {message.status === "done" &&
          message.citations &&
          message.citations.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {message.citations.map((c, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground"
                >
                  <span className="size-1.5 rounded-full bg-brand-teal" />
                  <span className="font-medium text-foreground/80">{c.label}</span>
                  <span className="text-muted-foreground/70">·</span>
                  <span>{c.source}</span>
                </span>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1 py-1.5">
      <span
        className="size-1.5 animate-bounce rounded-full bg-brand-teal"
        style={{ animationDelay: "0ms" }}
      />
      <span
        className="size-1.5 animate-bounce rounded-full bg-brand-teal"
        style={{ animationDelay: "120ms" }}
      />
      <span
        className="size-1.5 animate-bounce rounded-full bg-brand-teal"
        style={{ animationDelay: "240ms" }}
      />
    </div>
  );
}
