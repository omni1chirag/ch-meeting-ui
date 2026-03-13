// hooks/useSpacebarMic.ts
"use client";

import { useEffect, useRef } from "react";

type UseSpacebarMicProps = {
  isMicEnabled: boolean;
  setMicEnabled: (enabled: boolean) => void;
};

export function useSpacebarMic({
  isMicEnabled,
  setMicEnabled,
}: UseSpacebarMicProps) {
  const isHoldingRef = useRef(false);
  const pressStartRef = useRef<number | null>(null);
  const previousMicStateRef = useRef<boolean>(false);

  const HOLD_THRESHOLD = 200; // ms

  useEffect(() => {
    const isTyping = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat) return;
      if (isTyping(e.target)) return;

      e.preventDefault();

      pressStartRef.current = Date.now();
      previousMicStateRef.current = isMicEnabled;

      // Start hold detection
      setTimeout(() => {
        if (pressStartRef.current && !isHoldingRef.current) {
          isHoldingRef.current = true;
          setMicEnabled(true); // push-to-talk ON
        }
      }, HOLD_THRESHOLD);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      if (isTyping(e.target)) return;

      e.preventDefault();

      const pressDuration =
        pressStartRef.current !== null
          ? Date.now() - pressStartRef.current
          : 0;

      // HOLD behavior
      if (isHoldingRef.current) {
        setMicEnabled(false); // release -> mic OFF
      }
      // TAP behavior
      else if (pressDuration < HOLD_THRESHOLD) {
        setMicEnabled(!isMicEnabled); // toggle
      }

      // reset
      pressStartRef.current = null;
      isHoldingRef.current = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [isMicEnabled, setMicEnabled]);
}
