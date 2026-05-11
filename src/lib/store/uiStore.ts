"use client";

import { create } from "zustand";

interface UIState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  chatOpen: boolean;
  chatContext: string | null;
  pendingPromptId: string | null;
  toggleSidebar: () => void;
  setMobileNavOpen: (open: boolean) => void;
  setChatOpen: (
    open: boolean,
    context?: string | null,
    promptId?: string | null,
  ) => void;
  consumePendingPrompt: () => string | null;
}

export const useUIStore = create<UIState>((set, get) => ({
  sidebarCollapsed: false,
  mobileNavOpen: false,
  chatOpen: false,
  chatContext: null,
  pendingPromptId: null,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
  setChatOpen: (open, context = null, promptId = null) =>
    set(() => ({
      chatOpen: open,
      chatContext: open ? context : null,
      pendingPromptId: open ? promptId : null,
    })),
  consumePendingPrompt: () => {
    const id = get().pendingPromptId;
    if (id) set({ pendingPromptId: null });
    return id;
  },
}));
