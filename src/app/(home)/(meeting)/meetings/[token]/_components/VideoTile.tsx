"use client";

import { cn } from "@/lib/utils";
import {
  TrackReference,
  TrackReferenceOrPlaceholder,
  VideoTrack,
  isTrackReference,
  useIsSpeaking,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import { MicOff, Monitor, Pin, PinOff, User } from "lucide-react";

interface VideoTileProps {
  trackRef: TrackReferenceOrPlaceholder;
  onPinToggle?: () => void;
  isPinned?: boolean;
}

export default function VideoTile({
  trackRef,
  onPinToggle,
  isPinned,
}: VideoTileProps) {
  const participant = trackRef.participant;
  // 1. Reactivity: Listen for speaking updates
  const isSpeaking = useIsSpeaking(participant);

  // 2. Logic: Is the video active?
  const isRealTrack = isTrackReference(trackRef);
  const isScreenShare = trackRef.source === Track.Source.ScreenShare;
  const isCamera =
    isRealTrack &&
    trackRef.source === Track.Source.Camera &&
    !trackRef.publication.isMuted;

  const isLocal = participant.isLocal;

  const shouldMirror = isLocal && isCamera;

  return (
    <div className="relative w-full h-full bg-muted/50 overflow-hidden rounded-xl group/tile">
      {/* ===== VIDEO ===== */}
      {isRealTrack && (isCamera || isScreenShare) ? (
        <VideoTrack
          trackRef={trackRef as TrackReference}
          className={cn(
            "w-full h-full object-cover rounded-md",
            shouldMirror && "scale-x-[-1]"
          )}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-zinc-900">
          <div
            className={cn(
              "h-24 w-24 rounded-full flex items-center justify-center transition-all duration-300",
              isSpeaking
                ? "bg-primary text-primary-foreground scale-110"
                : "bg-muted text-muted-foreground"
            )}
          >
            {isScreenShare ? <Monitor size={48} /> : <User size={48} />}
          </div>
        </div>
      )}
      {/* === Speech Bubble === */}
      {/* <SpeechBubble participant={trackRef.participant} /> */}
      <div
        className={cn(
          "absolute inset-0 pointer-events-none transition-all duration-300 border-[4px] border-transparent rounded-xl z-10",
          isSpeaking &&
            "border-primary shadow-[inset_0_0_20px_var(--color-primary)]"
        )}
      />

      {/* ===== NAME / MIC ===== */}
      <div className="absolute bottom-3 left-3 z-20 flex items-center gap-2 bg-background/80 px-3 py-1.5 rounded-full">
        <span className="text-xs font-semibold truncate">
          {isScreenShare
            ? `${participant.name} (Presenting)`
            : `${participant.name}${participant.isLocal ? " (You)" : ""}`}
        </span>
        {!participant.isMicrophoneEnabled && (
          <MicOff size={14} className="text-destructive" />
        )}
      </div>


      {/* ===== PIN BUTTON ===== */}
      <div className="absolute top-3 right-3 opacity-0 group-hover/tile:opacity-100">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPinToggle?.();
          }}
          className="p-2 rounded-full bg-background/80 border"
        >
          {isPinned ? <PinOff size={16} /> : <Pin size={16} />}
        </button>
      </div>

      {/* <SpeechBubble participant={participant} /> */}
    </div>
  );
}
