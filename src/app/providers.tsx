"use client";

import { ThemeProvider } from "@/components/themes/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { Suspense } from "react";
import { SocketProvider } from "@/components/context/socket-context";
import { AuthProvider } from "@/components/context/auth-conext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { TimezoneInitializer } from "./TimezoneInitializer";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // 2 min staleTime — admin reference data (roles, permissions, orgs)
            // doesn't change on every render, avoids constant network chatter.
            staleTime: 2 * 60 * 1000,
            gcTime: 10 * 60 * 1000,
            retry: 1,
            // Admin panels don't need background refetch on window focus.
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SocketProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {/* TimezoneInitializer is the single place that handles timezone.
                The dead useEffect that used to live here has been removed. */}
            <TimezoneInitializer />
            <Suspense fallback={null}>{children}</Suspense>
            <Toaster />
          </ThemeProvider>
        </SocketProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}