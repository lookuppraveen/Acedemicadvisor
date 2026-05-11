"use client";

import { useState } from "react";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { PersonaProvider } from "@/lib/persona/PersonaProvider";
import { MOCK_CURRENT_USER } from "@/lib/mocks/users";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, refetchOnWindowFocus: false },
        },
      }),
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        <PersonaProvider user={MOCK_CURRENT_USER}>
          <TooltipProvider delay={150}>
            {children}
            <Toaster richColors closeButton position="top-right" />
          </TooltipProvider>
        </PersonaProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
