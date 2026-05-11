"use client";

import { create } from "zustand";

export type ChatRole = "user" | "assistant";

export interface ChatCitation {
  label: string;
  source: string;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  body: string;
  citations?: ChatCitation[];
  status: "streaming" | "done";
  createdAt: number;
}

export interface ChatSession {
  id: string;
  contextLabel: string;
  messages: ChatMessage[];
}

interface ChatState {
  sessions: Record<string, ChatSession>;
  activeSessionId: string | null;
  ensureSession: (contextLabel: string) => string;
  setActive: (sessionId: string | null) => void;
  appendUserMessage: (sessionId: string, body: string) => string;
  beginAssistantMessage: (sessionId: string) => string;
  appendAssistantToken: (sessionId: string, messageId: string, token: string) => void;
  completeAssistantMessage: (
    sessionId: string,
    messageId: string,
    citations?: ChatCitation[],
  ) => void;
  reset: (sessionId: string) => void;
}

const sid = () => Math.random().toString(36).slice(2, 10);

export const useChatStore = create<ChatState>((set, get) => ({
  sessions: {},
  activeSessionId: null,

  ensureSession: (contextLabel) => {
    const existing = Object.values(get().sessions).find(
      (s) => s.contextLabel === contextLabel,
    );
    if (existing) {
      set({ activeSessionId: existing.id });
      return existing.id;
    }
    const id = sid();
    set((s) => ({
      sessions: {
        ...s.sessions,
        [id]: { id, contextLabel, messages: [] },
      },
      activeSessionId: id,
    }));
    return id;
  },

  setActive: (sessionId) => set({ activeSessionId: sessionId }),

  appendUserMessage: (sessionId, body) => {
    const id = sid();
    set((s) => {
      const session = s.sessions[sessionId];
      if (!session) return s;
      return {
        sessions: {
          ...s.sessions,
          [sessionId]: {
            ...session,
            messages: [
              ...session.messages,
              {
                id,
                role: "user",
                body,
                status: "done",
                createdAt: Date.now(),
              },
            ],
          },
        },
      };
    });
    return id;
  },

  beginAssistantMessage: (sessionId) => {
    const id = sid();
    set((s) => {
      const session = s.sessions[sessionId];
      if (!session) return s;
      return {
        sessions: {
          ...s.sessions,
          [sessionId]: {
            ...session,
            messages: [
              ...session.messages,
              {
                id,
                role: "assistant",
                body: "",
                status: "streaming",
                createdAt: Date.now(),
              },
            ],
          },
        },
      };
    });
    return id;
  },

  appendAssistantToken: (sessionId, messageId, token) =>
    set((s) => {
      const session = s.sessions[sessionId];
      if (!session) return s;
      return {
        sessions: {
          ...s.sessions,
          [sessionId]: {
            ...session,
            messages: session.messages.map((m) =>
              m.id === messageId ? { ...m, body: m.body + token } : m,
            ),
          },
        },
      };
    }),

  completeAssistantMessage: (sessionId, messageId, citations) =>
    set((s) => {
      const session = s.sessions[sessionId];
      if (!session) return s;
      return {
        sessions: {
          ...s.sessions,
          [sessionId]: {
            ...session,
            messages: session.messages.map((m) =>
              m.id === messageId
                ? { ...m, status: "done", citations: citations ?? m.citations }
                : m,
            ),
          },
        },
      };
    }),

  reset: (sessionId) =>
    set((s) => {
      const session = s.sessions[sessionId];
      if (!session) return s;
      return {
        sessions: {
          ...s.sessions,
          [sessionId]: { ...session, messages: [] },
        },
      };
    }),
}));
