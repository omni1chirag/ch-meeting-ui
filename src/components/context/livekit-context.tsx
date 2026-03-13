import { clearAllEvents, emitEvent } from "@/components/event/event-bus";
import {
  ActionPanelEvent,
  ChatMessageEvent,
  EVENT_ACTION_PANEL,
  EVENT_CHAT_MESSAGE,
  EVENT_REFERENCE_PANEL,
  EVENT_TRANSCRIPTION,
  EVENT_TRANSCRIPTION_HISTORY,
  EVENT_TRANSCRIPTION_OVERLAY,
  EVENT_TRANSCRIPTION_SEGMENT,
  EVENT_TRANSLATE_MESSAGE,
  ReferencePanelEvent,
  TranscriptionEvent,
  TranslatedMessageEvent,
} from "@/components/event/event-type";
import { useLocalParticipant, useRoomContext } from "@livekit/components-react";
import {
  DataPacket_Kind,
  LocalParticipant,
  Participant,
  Room,
  RoomEvent,
} from "livekit-client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useThemeColor } from "../themes/theme-color-provider";
import { usePreJoinStore } from "@/store/prejoin.store";

type LivekitContextType = {
  room: Room;
  roomCode: string | null;
  meetingId: string;
  localParticipant: LocalParticipant;
  participantId: string;
  participantName: string | null;
  isParticipantHost: boolean;
  participantLanguage: string;
  referencePanel: boolean;
  transcriptionPanel: boolean;
  actionPanel: boolean;
  isMicrophoneEnabled: boolean;
  isScreenShareEnabled: boolean;
  isCameraEnabled: boolean;
  updateMetadata: (patch: Record<string, string>) => Promise<void>;
};

const LivekitContext = createContext<LivekitContextType | null>(null);

export function LivekitProvider({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const room = useRoomContext();
  const { chatColorTheme } = useThemeColor();

  const {
    localParticipant,
    isMicrophoneEnabled,
    isScreenShareEnabled,
    isCameraEnabled,
  } = useLocalParticipant();
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [meetingId, setMeetingId] = useState<string>();
  const [participantId, setParticipantId] = useState<string>();
  const [participantName, setParticipantName] = useState<string | null>(null);
  const [participantLanguage, setParticipantLanguage] = useState<string>("en");
  const [referencePanel, setReferencePanel] = useState<boolean>(false);
  const [transcriptionPanel, setTranscriptionPanel] = useState<boolean>(false);

  const [actionPanel, setActionPanel] = useState<boolean>(false);
  const [isParticipantHost, setIsParticipantHost] = useState<boolean>(false);
  const { displayName, micEnabled, camEnabled } = usePreJoinStore();
  const connectedRoom = room?.state === "connected" ? room : undefined;
  const metadataUpdateInFlight = useRef<Promise<void> | null>(null);

  const updateMetadata = useCallback(
    async (patch: Record<string, string>) => {
      if (!connectedRoom) return;

      const participant = connectedRoom.localParticipant;

      const run = async () => {
        const current = participant.metadata
          ? JSON.parse(participant.metadata)
          : {};

        const next = { ...current, ...patch };
        if (JSON.stringify(current) === JSON.stringify(next)) return;

        await participant.setMetadata(JSON.stringify(next));
      };

      metadataUpdateInFlight.current = (
        metadataUpdateInFlight.current ?? Promise.resolve()
      )
        .then(run)
        .catch(() => {});

      return metadataUpdateInFlight.current;
    },
    [connectedRoom],
  );

  useEffect(() => {
    if (!connectedRoom) return;

    updateMetadata({ chatColor: chatColorTheme });
  }, [chatColorTheme, connectedRoom, updateMetadata]);

  useEffect(() => {
    if (!room) return;

    const handleMetadataChanged = () => {
      const metadataStr = room.localParticipant?.metadata;
      if (metadataStr) {
        try {
          const parsed = JSON.parse(metadataStr);
          setParticipantLanguage(parsed.lang);
        } catch (e) {
          console.error("Failed to parse metadata", e);
        }
      }
    };

    handleMetadataChanged();

    room.on(RoomEvent.ParticipantMetadataChanged, handleMetadataChanged);

    return () => {
      room.off(RoomEvent.ParticipantMetadataChanged, handleMetadataChanged);
    };
  }, [room]);

  useEffect(() => {
    if (!connectedRoom) return;
    const p = connectedRoom.localParticipant;

    p.setMicrophoneEnabled(!!micEnabled);
    p.setCameraEnabled(!!camEnabled);
  }, [connectedRoom, micEnabled, camEnabled]);

  useEffect(() => {
    if (!room) return;
    const handleRoomConnected = async () => {
      const participant = room.localParticipant;

      setParticipantId(participant.identity ?? null);
      setParticipantName(participant.name ?? null);

      const attrs = participant.attributes ?? {};
      setReferencePanel(attrs.referencePanel == "true");
      setTranscriptionPanel(attrs.transcriptionPanel == "true");
      setActionPanel(attrs.actionPanel == "true");
      setIsParticipantHost(attrs.host == "true");
      if (!meetingId && attrs.meetingId) setMeetingId(attrs.meetingId);

      if (room.name) setRoomCode(room.name);
      if (room.metadata) setMeetingId(room.metadata);

      if (displayName && displayName !== participant.name) {
        await participant.setName(displayName);
        setParticipantName(displayName);
      }
    };

    room.once(RoomEvent.Connected, handleRoomConnected);

    if (room.state === "connected") handleRoomConnected();

    return () => {
      room.off(RoomEvent.Connected, handleRoomConnected);
    };
  }, [displayName, meetingId, room]);

  useEffect(() => {
    const handleDataReceived = (payload: Uint8Array, sender?: Participant) => {
      let decoded;
      try {
        decoded = JSON.parse(new TextDecoder().decode(payload));
        console.log("decoded", decoded);
      } catch {
        return;
      }
      const type = decoded?.type;
      if (type === EVENT_REFERENCE_PANEL) {
        emitEvent<ReferencePanelEvent>(EVENT_REFERENCE_PANEL, {
          data: decoded.data,
          sender,
        });
      }
      if (type === EVENT_ACTION_PANEL) {
        emitEvent<ActionPanelEvent>(EVENT_ACTION_PANEL, {
          data: decoded.data,
          sender,
        });
      }

      if (type === EVENT_TRANSLATE_MESSAGE) {
        emitEvent<TranslatedMessageEvent>(EVENT_TRANSLATE_MESSAGE, {
          data: decoded.data,
          sender,
        });
      }
      if (type === EVENT_CHAT_MESSAGE) {
        emitEvent<ChatMessageEvent>(EVENT_CHAT_MESSAGE, {
          data: decoded.data,
          sender,
        });
      }
    };
    const handleTranscriptionReceived = (
      payload: Uint8Array,
      sender?: Participant,
    ) => {
      let decoded;
      try {
        decoded = JSON.parse(new TextDecoder().decode(payload));
        console.log("decoded", decoded);
      } catch {
        return;
      }
      const type = decoded?.type;
      if (type === EVENT_TRANSCRIPTION) {
        emitEvent<TranscriptionEvent>(EVENT_TRANSCRIPTION_HISTORY, {
          data: decoded.data,
          sender,
        });
        emitEvent<TranscriptionEvent>(EVENT_TRANSCRIPTION_OVERLAY, {
          data: decoded.data,
          sender,
        });
      }
      if (type === EVENT_TRANSCRIPTION_SEGMENT) {
        emitEvent<TranscriptionEvent>(EVENT_TRANSCRIPTION_OVERLAY, {
          data: decoded.data,
          sender,
        });
      }
    };
    const onDataReceived = (
      payload: Uint8Array,
      sender?: Participant,
      _kind?: DataPacket_Kind,
      topic?: string,
    ) => {
      if (topic === "transcriptionReceived") {
        handleTranscriptionReceived(payload, sender);
      } else {
        handleDataReceived(payload, sender);
      }
    };

    room.on(RoomEvent.DataReceived, onDataReceived);

    return () => {
      room.off(RoomEvent.DataReceived, onDataReceived);
    };
  }, [room]);

  useEffect(() => {
    clearAllEvents();
    return () => {
      clearAllEvents();
    };
  }, []);

  const isReady = useMemo(
    () => !!roomCode && !!meetingId && !!participantId,
    [roomCode, meetingId, participantId],
  );

  if (!isReady) {
    return (
      <div className="flex h-full items-center justify-center">
        <h2 className="text-xl font-semibold typing-dots">Please Wait...</h2>
      </div>
    );
  }

  return (
    <>
      {meetingId && participantId && (
        <LivekitContext.Provider
          value={{
            room,
            roomCode,
            meetingId,
            localParticipant,
            participantId,
            participantName,
            isParticipantHost,
            participantLanguage,
            referencePanel,
            transcriptionPanel,
            actionPanel,
            isMicrophoneEnabled,
            isScreenShareEnabled,
            isCameraEnabled,
            updateMetadata,
          }}
        >
          {children}
        </LivekitContext.Provider>
      )}
    </>
  );
}

export function useLivekitContext() {
  const ctx = useContext(LivekitContext);
  if (!ctx) {
    throw new Error("useLivekitData must be used inside Livekit");
  }
  return ctx;
}
