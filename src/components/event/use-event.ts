import { useEffect, useRef } from "react";
import { subscribeEvent } from "./event-bus";

export function useEvent<T>(
  eventName: string,
  handler: (payload: T) => void
): void {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    const unsubscribe = subscribeEvent<T>(eventName, (payload) => {
      handlerRef.current(payload);
    });

    return unsubscribe;
  }, [eventName]);
}
