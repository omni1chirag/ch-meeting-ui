"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchParticipants } from "@/services/meeting.service";
import type { Participant } from "@/lib/validations/meeting";

export function useParticipants(searchQuery: string, minLength = 3) {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    
    if (!trimmed || trimmed.length < minLength) {
      setParticipants([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const search = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchParticipants(
          trimmed,
          controller.signal
        );
        
        if (!controller.signal.aborted) {
          setParticipants(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Failed to fetch participants");
          setParticipants([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    const timeoutId = setTimeout(search, 300);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [searchQuery, minLength]);

  const reset = useCallback(() => {
    setParticipants([]);
    setError(null);
    setLoading(false);
  }, []);

  return { participants, loading, error, reset };
}