"use client";

import { DataPacket_Kind, Participant, RoomEvent } from "livekit-client";
import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { useLocalParticipant, useRoomContext } from "@livekit/components-react";

interface SpeechBubbleProps {
  participant: Participant;
}

export default function SpeechBubble({ participant }: SpeechBubbleProps) {
  const [text, setText] = useState<string>("");
  const [isTranslated, setIsTranslated] = useState<boolean>(false);

  const room = useRoomContext();
  const { localParticipant } = useLocalParticipant();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const getMyLang = () => {
      try {
        if (localParticipant?.metadata) {
          return JSON.parse(localParticipant.metadata).lang || "en";
        }
      } catch (e) {
        // ignore errors
      }
      return "en";
    };

    const onDataReceived = (
      payload: Uint8Array,
      sender?: Participant,
      kind?: DataPacket_Kind,
      topic?: string
    ) => {
      if (topic !== "transcriptionReceived") return;

      try {
        const decoder = new TextDecoder();
        const data = JSON.parse(decoder.decode(payload));

        if (data.senderIdentity !== participant.identity) return;

        if (data.senderIdentity === localParticipant?.identity) return;

        const myLang = getMyLang();

        const translatedText = data.translations?.[myLang];
        const contentToShow = translatedText || data.original;

        if (contentToShow) {
          setText(contentToShow);
          setIsTranslated(!!translatedText); // Track if we used a translation

          if (timeoutRef.current) clearTimeout(timeoutRef.current);
          timeoutRef.current = setTimeout(() => setText(""), 4000);
        }
      } catch (e) {
        console.error("Failed to parse subtitle data:", e);
      }
    };

    room.on(RoomEvent.DataReceived, onDataReceived);

    return () => {
      room.off(RoomEvent.DataReceived, onDataReceived);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [room, participant, localParticipant]);

  if (!text) return null;

  return (
    <div
      className={cn(
        "absolute bottom-12 left-3 right-3 z-[60]",
        "flex justify-center md:justify-start", // Centered on mobile, Left align on desktop tiles
        "pointer-events-none"
      )}
    >
      <div
        className={cn(
          "max-w-[85%] md:max-w-[70%]",
          "bg-black/60 backdrop-blur-md shadow-sm",
          "border border-white/10",
          "px-3 py-2 rounded-2xl rounded-bl-none",
          // Animation
          "animate-in fade-in slide-in-from-bottom-2 zoom-in-95 duration-200"
        )}
      >
        <div className="flex flex-col">
          {/* Main Subtitle Text */}
          <span
            className={cn(
              "text-sm text-white font-medium leading-relaxed",
              "break-words drop-shadow-sm line-clamp-2"
            )}
          >
            {text}
          </span>

          {/* Subtle 'Translated' indicator (Optional) */}
          {isTranslated && (
            <span className="text-[10px] text-white/50 uppercase tracking-wider font-bold mt-1">
              Translated
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
