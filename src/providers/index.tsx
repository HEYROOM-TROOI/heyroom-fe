"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";
import { OneSignalProvider } from "@/components/providers/one-signal-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            gcTime: 5 * 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
            refetchOnReconnect: true,
          },
          mutations: {
            // Mutations that don't supply their own onError still surface
            // failures to the user instead of dying silently. Per-mutation
            // onError still wins because TanStack Query merges defaults
            // beneath the call-site options.
            retry: 0,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <OneSignalProvider />
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        duration={6000}
        toastOptions={{
          classNames: {
            toast: "font-sans text-sm",
          },
        }}
      />
    </QueryClientProvider>
  );
}
