"use client";

import { apiClient } from "@/lib/api-client";
import { useQuery } from "@tanstack/react-query";

interface AccessContext {
  [key: string]: boolean;
}

interface AccessContextResponse {
  data: AccessContext;
  status: "Success" | "Error";
  message?: string;
}

async function fetchAccessContext(): Promise<AccessContext> {
  const response = await apiClient.get("/v1/access-context", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (response.status < 200 || response.status >= 300) {
    throw new Error("Failed to fetch access context");
  }

  const result: AccessContextResponse = response.data as AccessContextResponse;
  
  if (result.status === "Error") {
    throw new Error(result.message || "Failed to fetch access context");
  }

  return result.data || {};
}

interface UseAccessContextReturn {
  accessContext: AccessContext;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useAccessContext(): UseAccessContextReturn {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["access-context"],
    queryFn: fetchAccessContext,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    refetchOnWindowFocus: false,
    retry: 1,
  });

  return {
    accessContext: data ?? {},
    isLoading,
    error: error as Error | null,
    refetch,
  };
}