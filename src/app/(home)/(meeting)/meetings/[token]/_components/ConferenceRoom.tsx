"use client";

import { cn } from "@/lib/utils";
import {
  ConnectionStateToast,
  TrackReferenceOrPlaceholder,
  useTracks,
} from "@livekit/components-react";
import { Track, RoomEvent } from "livekit-client";
import { Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import ControlsOverlay from "./ControlsOverlay";
import { TargetedAudioRenderer } from "./TargetedAudioRenderer";
import TranscriptionOverlay from "./TranscriptionOverlay";
import VideoTile from "./VideoTile";
import { useLivekitContext } from "@/components/context/livekit-context";

export default function ConferenceRoom() {
  const [pinnedTrackSid, setPinnedTrackSid] = useState<string | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { room } = useLivekitContext();

  // Listen for recording status from agent
  useEffect(() => {
    if (!room) return;

    const handleRecordingStatus = (
      payload: Uint8Array,
    ) => {
      try {
        const decoded = JSON.parse(new TextDecoder().decode(payload));
        
        if (decoded.type === "RECORDING_STATUS") {
          setIsRecording(decoded.is_recording);
        }
      } catch (e) {
        // Silently ignore non-JSON data
      }
    };

    room.on(RoomEvent.DataReceived, handleRecordingStatus);

    return () => {
      room.off(RoomEvent.DataReceived, handleRecordingStatus);
    };
  }, [room]);

  // Track-based rendering ONLY
  const allTracks = useTracks(
    [
      { source: Track.Source.ScreenShare, withPlaceholder: false },
      { source: Track.Source.Camera, withPlaceholder: true },
    ],
    { onlySubscribed: true }
  );

  // Agent filtering
  const tracks = useMemo(() => {
    return allTracks.filter((track) => {
      const identity = track.participant.identity;
      const isAgent =
        identity.startsWith("agent-") || identity === "cpu-scribe";
      return !isAgent;
    });
  }, [allTracks]);

  const autoPinnedRef = useRef(false);
  useEffect(() => {
    const screenTrack = tracks.find(
      (t) => t.source === Track.Source.ScreenShare && t.publication?.trackSid
    );
    const handlePinnedTrackIdChanged = () => {
      if (screenTrack?.publication?.trackSid) {
        if (!autoPinnedRef.current) {
          setPinnedTrackSid(screenTrack.publication.trackSid);
          autoPinnedRef.current = true;
        }
        return;
      }

      autoPinnedRef.current = false;
    };
    handlePinnedTrackIdChanged();
  }, [tracks]);

  useEffect(() => {
    const updatePin = () => {
      if (
        pinnedTrackSid &&
        !tracks.some((t) => t.publication?.trackSid === pinnedTrackSid)
      ) {
        setPinnedTrackSid(null);
      }
    };
    updatePin();
  }, [tracks, pinnedTrackSid]);

  // Pin logic (track-based, safe)
  const { pinnedTrack, gridTracks } = useMemo(() => {
    const pinned = pinnedTrackSid
      ? tracks.find((t) => t.publication?.trackSid === pinnedTrackSid)
      : undefined;

    const remaining = pinned
      ? tracks.filter((t) => t.publication?.trackSid !== pinnedTrackSid)
      : tracks;

    return { pinnedTrack: pinned, gridTracks: remaining };
  }, [tracks, pinnedTrackSid]);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(console.error);
      setIsFullScreen(true);
    } else {
      document.exitFullscreen().catch(console.error);
      setIsFullScreen(false);
    }
  };

  const handleManualPin = (track: TrackReferenceOrPlaceholder) => {
    const sid = track.publication?.trackSid;
    if (!sid) {
      console.warn("Cannot pin track without trackSid", track);
      return;
    }

    setPinnedTrackSid(sid);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-background text-foreground overflow-hidden group/room"
    >
      {/* Recording Indicator */}
      {isRecording && (
        <div className="absolute top-4 right-4 z-50 bg-red-600/90 text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-2 shadow-lg animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="h-2 w-2 rounded-full bg-white animate-pulse" />
          <span className="font-medium">REC</span>
        </div>
      )}

      <div className="absolute inset-0 p-2 flex gap-4 transition-all duration-300">
        {/* ================= PINNED MODE ================= */}
        {pinnedTrack && (
          <>
            {/* Spotlight Area */}
            <div className="flex-1 relative rounded-xl overflow-hidden border border-border bg-card shadow-lg animate-in fade-in zoom-in-95 duration-300">
              <VideoTile
                trackRef={pinnedTrack}
                isPinned={true}
                onPinToggle={() => setPinnedTrackSid(null)}
              />
            </div>

            {/* Sidebar (Only if there are other people) */}
            {gridTracks.length > 0 && (
              <div className="w-64 flex flex-col gap-3 overflow-y-auto">
                {gridTracks.map((track) => (
                  <div
                    key={`${track.participant.identity}-${track.source}`}
                    className="aspect-video relative rounded-lg overflow-hidden border border-border bg-muted shrink-0"
                  >
                    <VideoTile
                      trackRef={track}
                      onPinToggle={() => handleManualPin(track)}
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ================= GRID MODE ================= */}
        {!pinnedTrack && (
          <div
            className={cn(
              "grid gap-4 w-full h-full transition-all duration-500 ease-in-out",
              gridTracks.length === 1 && "grid-cols-1",
              gridTracks.length === 2 && "grid-cols-1 md:grid-cols-2",
              gridTracks.length > 2 &&
                gridTracks.length <= 4 &&
                "grid-cols-2 grid-rows-2",
              gridTracks.length > 4 &&
                "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-fr"
            )}
          >
            {gridTracks.map((track) => (
              <div
                // SAFE KEY: Combine Identity + Source
                key={`${track.participant.identity}-${track.source}`}
                className="relative rounded-xl overflow-hidden border border-border bg-card shadow-sm hover:border-primary/50 transition-colors"
              >
                <VideoTile
                  trackRef={track}
                  onPinToggle={() => handleManualPin(track)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ================= Overlays (Subtitle & Controls) ================= */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 opacity-0 translate-y-4 group-hover/room:opacity-100 group-hover/room:translate-y-0">
        <div className="flex items-center gap-2 p-1.5 rounded-full border border-border bg-background/80 backdrop-blur-md shadow-2xl">
          <ControlsOverlay />
          <div className="w-px h-4 bg-border mx-1" />
          <button
            onClick={toggleFullScreen}
            className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            {isFullScreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>
      <TranscriptionOverlay />
      <TargetedAudioRenderer />
      <ConnectionStateToast className="fixed top-4 left-1/2 -translate-x-1/2 z-60" />
    </div>
  );
}