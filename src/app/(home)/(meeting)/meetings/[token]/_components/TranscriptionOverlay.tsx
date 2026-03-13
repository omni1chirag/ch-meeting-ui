"use client";

import { useLivekitContext } from "@/components/context/livekit-context";
import {
  EVENT_TRANSCRIPTION_OVERLAY,
  TranscriptionEvent,
} from "@/components/event/event-type";
import { useEvent } from "@/components/event/use-event";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface ActiveCaption {
  segmentId: string;
  senderIdentity: string;
  senderName: string;
  text: string;
  lang: string; // The language of the text currently being shown
  isFinal: boolean;
  ts: number;
  isTranslated: boolean;
}

const MAX_VISIBLE_CAPTIONS = 3;

export default function TranscriptionOverlay() {
  const [captions, setCaptions] = useState<Record<string, ActiveCaption>>({});
  const { localParticipant, participantLanguage } = useLivekitContext();

  const handleTransitionEvent = ({ data }: TranscriptionEvent) => {
    // Ignore own messages (we don't caption ourselves usually, avoids distraction)
    if (data.senderIdentity === localParticipant.identity) return;

    const myLang = participantLanguage || "en";
    
    // Logic: Determine best text to show (Translation > Original)
    let textToShow = data.original;
    let langOfText = data.source_lang || "en";
    let isTranslated = false;

    if (data.is_final && data.translations && data.translations[myLang]) {
      textToShow = data.translations[myLang];
      langOfText = myLang;
      isTranslated = true;
    }

    //CLEANUP: Trim whitespace to detect empty packets
    const cleanedText = textToShow ? textToShow.trim() : "";

    setCaptions((prev) => {
      const newState = { ...prev };
      const segmentId = data.transcriptionSegmentId;
      if (!segmentId) return prev;

      // HANDLING EMPTY/NOISE PACKETS
      if (!cleanedText) {
        // If we previously had text for this segment, DELETE IT (Hallucination correction)
        if (newState[segmentId]) {
          delete newState[segmentId];
          return newState;
        }
        // If it's new and empty, ignore it completely (Don't create a black box)
        return prev;
      }

      // Update State
      newState[segmentId] = {
        segmentId,
        senderIdentity: data.senderIdentity,
        senderName: data.senderName || "Speaker",
        text: cleanedText,
        lang: langOfText,
        isFinal: data.is_final ?? false,
        isTranslated,
        // Update timestamp to keep it alive
        ts: Date.now(), 
      };

      return newState;
    });
  };

  useEvent<TranscriptionEvent>(
    EVENT_TRANSCRIPTION_OVERLAY,
    handleTransitionEvent
  );

  // GARBAGE COLLECTION LOOP
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      
      setCaptions((prev) => {
        const entries = Object.entries(prev);
        if (entries.length === 0) return prev;

        // Determine which captions are visible (Newest 3)
        const sortedKeys = entries
            .sort(([, a], [, b]) => b.ts - a.ts)
            .map(([key]) => key);
        
        const topKeys = new Set(sortedKeys.slice(0, MAX_VISIBLE_CAPTIONS));

        const newState = { ...prev };
        let changed = false;

        entries.forEach(([key, val]) => {
          const age = now - val.ts;
          const isHidden = !topKeys.has(key);

          // Old Final: Kept for 5s to read.
          const isOldFinal = val.isFinal && age > 5000;
          
          // Stuck Interim: If interim hasn't updated in 2s, kill it (User stopped talking).
          const isStuckInterim = !val.isFinal && age > 2000;

          // Hidden & Old: If it's not visible and > 1s old, clear memory.
          const isHiddenGarbage = isHidden && age > 1000;

          if (isOldFinal || isStuckInterim || isHiddenGarbage) {
             delete newState[key];
             changed = true;
          }
        });

        return changed ? newState : prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Sort for Rendering (Newest at bottom visually)
  const activeList = Object.values(captions)
    .sort((a, b) => b.ts - a.ts)
    .slice(0, MAX_VISIBLE_CAPTIONS);

  if (activeList.length === 0) return null;

  return (
    <div
      className={cn(
        "absolute bottom-24 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-50 pointer-events-none",
        "flex flex-col-reverse items-center gap-3"
      )}
    >
      {activeList.map((cap, index) => (
        <div
          key={cap.segmentId}
          className={cn(
            "relative backdrop-blur-md shadow-lg transition-all duration-500 ease-out",
            "px-6 py-3 rounded-2xl border",
            "animate-in slide-in-from-bottom-4 fade-in",
            "will-change-transform", // Performance hint for browser
            
            // Visual hierarchy: Top item is bright/large, older items fade/shrink
            index === 0
              ? "bg-black/70 border-white/10 scale-100 opacity-100"
              : "bg-black/40 border-transparent scale-95 opacity-60 mb-[-10px]",
              
            // Final = Solid Border, Interim = Dashed
            cap.isFinal ? "border-primary/20" : "border-dashed border-white/10"
          )}
        >
          <div className="flex items-center justify-between gap-4 mb-1">
            <span className="text-[10px] font-bold tracking-wider uppercase text-primary/80">
              {cap.senderName}
            </span>
            <div className="flex gap-1">
               {/* Show 'Listening...' indicator if we are waiting for final */}
               {!cap.isFinal && cap.lang !== participantLanguage && (
                 <span className="text-[9px] text-muted-foreground animate-pulse">
                   Listening...
                 </span>
               )}
               <span className="text-[9px] bg-white/10 px-1.5 py-0.5 rounded text-white/70">
                {cap.lang}
               </span>
            </div>
          </div>
          
          <p
            className={cn(
              "leading-snug text-center transition-colors duration-300",
              "text-base md:text-lg",
              cap.isFinal ? "text-white font-medium" : "text-white/60 italic"
            )}
          >
            {cap.text}
            {/* Typewriter Cursor for interim results */}
            {!cap.isFinal && (
               <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-primary animate-pulse" />
            )}
          </p>
        </div>
      ))}
    </div>
  );
}