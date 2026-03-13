import {
  EVENT_TRANSCRIPTION_HISTORY,
  EVENT_TRANSCRIPTION_OVERLAY,
  TranscriptionEvent,
} from "@/components/event/event-type";
import { useEvent } from "@/components/event/use-event";
import { fetchTranscriptions } from "@/services/transcription.service";
import {
  History,
  SpeakingBlock,
  SpeakingBubble,
  TranscriptionListResponse,
} from "@/types/transcription";
import { useEffect, useRef, useState } from "react";
import { useLivekitContext } from "../../context/livekit-context";
import { cn } from "@/lib/utils";
import { getContrastRatio } from "@/components/ui/custom-color-picker";

export function HistoryPanel() {
  const { meetingId, participantId, localParticipant, participantLanguage } =
    useLivekitContext();

  const historyEndRef = useRef<HTMLDivElement | null>(null);
  const shouldAutoScroll = useRef(true);

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    shouldAutoScroll.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < 50;
  };

  const [histories, setHistories] = useState<History[]>([]);
  const [speakingMap, setSpeakingMap] = useState<Record<string, SpeakingBlock>>(
    {}
  );

  const handleTransitionEvent = ({ data }: TranscriptionEvent) => {
    const myLang = participantLanguage;
    const senderIdentity = data.senderIdentity;
    const original = data.original;
    const senderName = data.senderName;
    const chatColor = data.chatColor;

    setSpeakingMap((prev) => {
      const copy = { ...prev };
      delete copy[senderIdentity];
      return copy;
    });

    const translatedText = (data.translations as Record<string, string>)?.[
      myLang
    ];

    setHistories((prev) => [
      ...prev,
      {
        transcriptionSegmentId: data.transcriptionSegmentId,
        participantName: senderName,
        chatColor: chatColor,
        participantId: senderIdentity,
        isMine: participantId === senderIdentity,
        audio_text: translatedText ?? original ?? "…",
        speak_at: data.timestamp,
      },
    ]);
  };

  useEvent<TranscriptionEvent>(
    EVENT_TRANSCRIPTION_HISTORY,
    handleTransitionEvent
  );

  const handleTransitionSegmentEvent = ({ data }: TranscriptionEvent) => {
    const senderIdentity = data.senderIdentity;
    const original = data.original;
    const senderName = data.senderName;
    if (data.is_final == true) {
      setSpeakingMap((prev) => {
        const copy = { ...prev };
        delete copy[senderIdentity];
        return copy;
      });
    } else {
      setSpeakingMap((prev) => {
        if (prev[senderIdentity]?.audio_text === original) return prev;
        return {
          ...prev,
          [senderIdentity]: {
            chatColor: data.chatColor,
            participantName: senderName,
            speak_at: data.timestamp,
            audio_text: original || "speaking",
          },
        };
      });
      if (!shouldAutoScroll.current) return;

      historyEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  };

  useEvent<TranscriptionEvent>(
    EVENT_TRANSCRIPTION_OVERLAY,
    handleTransitionSegmentEvent
  );

  useEffect(() => {
    const loadTranscriptions = async () => {
      if (!meetingId || !participantId) return;

      const mapTranscriptionToHistory = (
        item: TranscriptionListResponse,
        myParticipantId: string
      ): History => {
        return {
          transcriptionSegmentId: item.transcriptionSegmentId,
          chatColor: item.chatColor,
          participantId: item.participantId,
          participantName: item.senderName,
          isMine: item.participantId === myParticipantId,
          audio_text: item.translatedText ?? item.original,
          speak_at: item.timestamp ?? Date.now(),
        };
      };

      const transcriptions = await fetchTranscriptions(
        meetingId,
        participantId
      );

      if (transcriptions) {
        setHistories(
          transcriptions.map((item) =>
            mapTranscriptionToHistory(item, participantId)
          )
        );
      }
    };
    loadTranscriptions();
  }, [meetingId, participantId]);

  useEffect(() => {
    if (!shouldAutoScroll.current) return;

    historyEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [histories.length, speakingMap.length]);

  const liveMessages = Object.entries(speakingMap).map(
    ([participantId, data]): SpeakingBubble => ({
      participantId,
      chatColor: data.chatColor,
      participantName:
        data.participantName ??
        (participantId === localParticipant.identity
          ? localParticipant.name ?? "You"
          : "Participant"),
      isMine: participantId === localParticipant.identity,
      audio_text: data.audio_text,
      isSpeaking: true,
    })
  );

  return (
    <section className="flex h-full min-h-0 flex-col gap-4">
      <div className="flex-1 min-h-0 px-4 py-3 space-y-4" onScroll={onScroll}>
        {histories?.length === 0 && liveMessages?.length === 0 ? (
          <div className="flex h-full min-h-[75vh] flex-1 items-center justify-center">
            <div className="text-muted-foreground text-xs text-center max-w-xs">
              No conversation yet. Start the conversation
            </div>
          </div>
        ) : (
          <>
            {histories?.map((msg) => {
              return <Hitory key={msg.transcriptionSegmentId} msg={msg} />;
            })}
            {liveMessages.map((msg) => (
              <Speaking key={`speaking-${msg.participantId}`} msg={msg} />
            ))}
          </>
        )}
        <div ref={historyEndRef}></div>
      </div>
    </section>
  );
}

export function Speaking({ msg }: { msg: SpeakingBubble }) {
  const isMine = msg.isMine;
  const initials = msg.participantName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div className={`w-full flex ${isMine ? "justify-end" : "justify-start"}`}>
      <div
        className={`w-full flex gap-3 ${
          isMine ? "flex-row-reverse text-right" : "flex-row"
        }`}
      >
        <div
          style={{ backgroundColor: msg.chatColor }}
          className={`${cn(
            "w-8 h-8 rounded-full bg-accent flex items-center justify-center text-xs font-bold shrink-0",
            getContrastRatio(msg.chatColor)
          )}`}
        >
          {initials}
        </div>

        <div
          style={{ backgroundColor: msg.chatColor }}
          className={`max-w-[70%] rounded-lg px-3 py-2 text-sm ${
            isMine
              ? `${cn(getContrastRatio(msg.chatColor))}`
              : `${cn(
                  "bg-muted text-foreground",
                  getContrastRatio(msg.chatColor)
                )}`
          }`}
        >
          <div className="text-[10px] font-semibold opacity-80 mb-1">
            {msg.participantName}
          </div>
          <div className="full wrap-break-word whitespace-pre-wrap text-xs typing-dots">
            {msg.audio_text}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Hitory({ msg }: { msg: History }) {
  const isMine = msg.isMine;
  const initials = msg.participantName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div className={`w-full flex ${isMine ? "justify-end" : "justify-start"}`}>
      <div
        className={`w-full flex gap-3 ${
          isMine ? "flex-row-reverse text-right" : "flex-row"
        }`}
      >
        <div
          style={{ backgroundColor: msg.chatColor }}
          className={`${cn(
            "w-8 h-8 rounded-full bg-accent flex items-center justify-center text-xs font-bold shrink-0",
            getContrastRatio(msg.chatColor)
          )}`}
        >
          {initials}
        </div>
        <div
          style={{ backgroundColor: msg.chatColor }}
          className={`max-w-[70%] rounded-lg px-3 py-2 text-sm ${
            isMine
              ? `${cn(getContrastRatio(msg.chatColor))}`
              : `${cn(
                  "bg-muted text-foreground",
                  getContrastRatio(msg.chatColor)
                )}`
          }`}
        >
          <div className="text-[10px] font-semibold opacity-80 mb-1">
            {msg.participantName}
          </div>
          <div className="full wrap-break-word whitespace-pre-wrap text-xs">
            {msg.audio_text}
          </div>

          <div className="text-[10px] opacity-60 mt-1">
            {new Date(msg.speak_at).toLocaleTimeString()}
          </div>
        </div>
      </div>
    </div>
  );
}
