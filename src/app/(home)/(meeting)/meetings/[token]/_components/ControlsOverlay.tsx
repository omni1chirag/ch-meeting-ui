"use client";

import { useLivekitContext } from "@/components/context/livekit-context";
import { useUser } from "@/components/context/user-context";
import { cn } from "@/lib/utils";
import { LocalParticipant, Participant, Room, RoomEvent } from "livekit-client";
import {
  Check,
  Circle,
  Copy,
  Mic,
  MicOff,
  MonitorUp,
  MonitorX,
  Phone,
  Square,
  Video,
  VideoOff
} from "lucide-react";
import { useRouter } from "next/navigation";
import { JSX, useEffect, useState } from "react";
import { useSpacebarMic } from "../_hook/useSpacebarMic";
import HostWaitingPanel from "./HostWaitingPanel";
import { LanguageSelector } from "./LanguageSelector";

export default function ControlsOverlay() {
  const {
    room,
    roomCode,
    localParticipant,
    isMicrophoneEnabled,
    isParticipantHost,
    isCameraEnabled,
    isScreenShareEnabled,
  } = useLivekitContext();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const isLocalScreenSharing = isScreenShareEnabled ?? false;
  const { user } = useUser();
  const redirectUrl = user.roleType == "GUEST" ? "/login" : "/dashboard";

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSessionId, setRecordingSessionId] = useState<string | null>(
    null,
  );
  const [recordingDuration, setRecordingDuration] = useState(0);

  // Listen for recording status updates from agent
  useEffect(() => {
    if (!room) return;

    const handleRecordingStatus = (
      payload: Uint8Array,
      participant?: Participant,
    ) => {
      try {
        const decoded = JSON.parse(new TextDecoder().decode(payload));

        if (decoded.type === "RECORDING_STATUS") {
          setIsRecording(decoded.is_recording);
          setRecordingSessionId(decoded.session_id);

          if (!decoded.is_recording) {
            // Recording stopped, show metadata if needed
            console.log("Recording metadata:", decoded.metadata);
            setRecordingDuration(0);
          }
        }
      } catch (e) {
        console.error("Failed to parse recording status:", e);
      }
    };

    room.on(RoomEvent.DataReceived, handleRecordingStatus);

    return () => {
      room.off(RoomEvent.DataReceived, handleRecordingStatus);
    };
  }, [room]);

  // Update recording duration
  useEffect(() => {
    if (!isRecording) return;

    const interval = setInterval(() => {
      setRecordingDuration((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRecording]);

  const startRecording = async () => {
    if (busy || !room) return;
    setBusy(true);

    try {
      // Send command to agent via data channel
      const command = JSON.stringify({
        type: "START_RECORDING",
        timestamp: Date.now(),
      });

      await room.localParticipant.publishData(
        new TextEncoder().encode(command),
        { reliable: true },
      );

      console.log("Recording start command sent");
    } catch (err) {
      console.error("Failed to start recording:", err);
      alert("Failed to start recording");
    } finally {
      setBusy(false);
    }
  };

  const [isStopping, setIsStopping] = useState(false); // Add a stopping state

  const stopRecording = async () => {
    // Prevent double clicks
    if (busy || !room || isStopping) return;

    setBusy(true);
    setIsStopping(true); // 1. Immediately block further clicks

    try {
      const command = JSON.stringify({
        type: "STOP_RECORDING",
        timestamp: Date.now(),
      });

      // 2. Send command
      await room.localParticipant.publishData(
        new TextEncoder().encode(command),
        { reliable: true },
      );

      console.log("Recording stop command sent");

      // OPTIONAL: You can assume success here and update UI to "Stopping..."
      // The actual "isRecording: false" will come from the backend later.
    } catch (err) {
      console.error("Failed to stop recording:", err);
      alert("Failed to stop recording");
      setIsStopping(false); // Re-enable if there was a network error sending the command
    } finally {
      setBusy(false);
      // Do NOT set isStopping(false) here.
      // Let the backend's "RECORDING_STATUS" message handler turn off the recording state.
    }
  };

  useSpacebarMic({
    isMicEnabled: isMicrophoneEnabled,
    setMicEnabled: (enabled) => localParticipant.setMicrophoneEnabled(enabled),
  });

  const toggleTrack = (source: "microphone" | "camera") => {
    if (source === "microphone") {
      localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } else {
      localParticipant.setCameraEnabled(!isCameraEnabled);
    }
  };

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <>
      {/* Export isRecording state for parent component */}
      <div className="flex items-center gap-1.5">
        <LanguageSelector defaultLang={user.preference.languageCode} />

        <ControlButton
          isActive={isMicrophoneEnabled}
          onClick={() => toggleTrack("microphone")}
          onIcon={<Mic size={16} />}
          offIcon={<MicOff size={16} />}
        />

        <ControlButton
          isActive={isCameraEnabled}
          onClick={() => toggleTrack("camera")}
          onIcon={<Video size={16} />}
          offIcon={<VideoOff size={16} />}
        />

        <CopyInviteButton roomCode={roomCode} />

        <ScreenShareButton
          room={room}
          localParticipant={localParticipant}
          isScreenShareEnabled={isLocalScreenSharing}
        />

        {isParticipantHost && <HostWaitingPanel />}

        {isParticipantHost && (
          <div className="flex items-center gap-2">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={busy}
              className={cn(
                "relative flex items-center gap-2 px-3 py-2 rounded-full transition-all",
                isRecording
                  ? "bg-red-600/20 text-red-500 hover:bg-red-600/30"
                  : "bg-secondary hover:bg-secondary/80 text-secondary-foreground",
                busy && "opacity-50 cursor-not-allowed",
              )}
              title={
                isRecording ? "Stop Recording" : "Start Recording (Host only)"
              }
            >
              {isRecording ? (
                <>
                  <Circle
                    className="text-red-500 fill-red-500 animate-pulse"
                    size={12}
                  />
                  <span className="text-xs font-medium">
                    {formatDuration(recordingDuration)}
                  </span>
                </>
              ) : (
                <Square className="text-red-400" size={16} />
              )}

              {isRecording && (
                <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-red-500 animate-ping" />
              )}
            </button>
          </div>
        )}
      </div>
      {/* Hidden data attribute to share recording state with parent */}
      <div data-recording-active={isRecording} className="hidden" />
      <button
        onClick={() => router.replace(redirectUrl)}
        className="p-3 rounded-full bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all ml-2 border border-transparent hover:border-destructive/20"
      >
        <Phone size={16} className="fill-current" />
      </button>
    </>
  );
}

function ControlButton({
  isActive,
  onClick,
  onIcon,
  offIcon,
}: {
  readonly isActive: boolean;
  readonly onClick: () => void;
  readonly onIcon: JSX.Element;
  readonly offIcon: JSX.Element;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "p-2 rounded-full transition-all duration-200 border",
        isActive
          ? "bg-secondary text-secondary-foreground border-border hover:bg-secondary/80"
          : "bg-destructive text-destructive-foreground border-destructive hover:bg-destructive/90",
      )}
    >
      {isActive ? onIcon : offIcon}
    </button>
  );
}

// Export hook for parent components to access recording state
export function useRecordingState() {
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    const checkRecordingState = () => {
      const element = document.querySelector("[data-recording-active]");
      if (element) {
        setIsRecording(
          element.getAttribute("data-recording-active") === "true",
        );
      }
    };

    const interval = setInterval(checkRecordingState, 100);
    return () => clearInterval(interval);
  }, []);

  return isRecording;
}

function CopyInviteButton({ roomCode }: { roomCode: string | null }) {
  const [copied, setCopied] = useState(false);

  const copyInviteLink = async () => {
    if (!roomCode) return;

    const inviteLink = `${window.location.origin}/invite?roomCode=${roomCode}`;
    await navigator.clipboard.writeText(inviteLink);

    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      onClick={copyInviteLink}
      className={cn(
        "relative p-2 rounded-full transition-all duration-300",
        copied
          ? "bg-green-500 text-white"
          : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
      )}
      title="Copy invite link"
    >
      {copied ? <Check size={16} /> : <Copy size={16} />}
    </button>
  );
}

function ScreenShareButton({
  room,
  localParticipant,
  isScreenShareEnabled,
}: {
  room: Room;
  localParticipant: LocalParticipant;
  isScreenShareEnabled: boolean;
}) {
  const [busy, setBusy] = useState(false);

  const toggleScreenShare = async () => {
    if (!room || busy) return;

    try {
      setBusy(true);
      await localParticipant.setScreenShareEnabled(!isScreenShareEnabled);
    } catch (err) {
      console.error("Screen share failed", err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={toggleScreenShare}
      disabled={busy}
      className={cn(
        "p-2 rounded-full transition-all",
        "bg-secondary hover:bg-secondary/80",
        busy && "opacity-50 cursor-not-allowed",
      )}
      title={isScreenShareEnabled ? "Stop screen share" : "Share screen"}
    >
      {isScreenShareEnabled ? <MonitorX size={16} /> : <MonitorUp size={16} />}
    </button>
  );
}
