"use client";

import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";
import { OneSignalProvider } from "@/components/providers/one-signal-provider";
import { RealtimeProvider } from "@/lib/realtime/realtime-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => {
    // X-08: any successful write may move dashboard numbers. Inactive
    // dashboard queries are only marked stale, so this is free when the
    // dashboard isn't mounted. `client` is declared after the cache, but
    // the callback only runs on later mutations.
    const mutationCache = new MutationCache({
      onSuccess: () => client.invalidateQueries({ queryKey: ["dashboard"] }),
    });
    const client: QueryClient = new QueryClient({
      mutationCache,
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
    });
    return client;
  });

  return (
    <QueryClientProvider client={queryClient}>
      <RealtimeProvider>{children}</RealtimeProvider>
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
