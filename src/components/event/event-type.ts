import {
  ChatLanguageMessage,
  ChatMessageData,
  TranscriptionEventData,
} from "@/types/meeting";
import { Participant } from "livekit-client";

export const EVENT_REFERENCE_PANEL = "REFERENCE_PANEL" as const;
export const EVENT_ACTION_PANEL = "ACTION_PANEL" as const;
export const EVENT_TRANSCRIPTION = "TRANSCRIPTION" as const;
export const EVENT_TRANSCRIPTION_SEGMENT = "TRANSCRIPTION_SEGMENT" as const;
export const EVENT_TRANSCRIPTION_HISTORY = "TRANSCRIPTION_HISTORY" as const;
export const EVENT_TRANSCRIPTION_OVERLAY = "TRANSCRIPTION_OVERLAY" as const;

export const EVENT_TRANSLATE_MESSAGE = "TRANSLATE_MESSAGE" as const;
export const EVENT_CHAT_MESSAGE = "CHAT_MESSAGE" as const;

export type Event = {
  sender?: Participant;
};
export type ReferencePanelEvent = {
  data: Record<string, unknown>;
} & Event;

export type ActionPanelEvent = {
  data: Record<string, unknown>;
} & Event;

export type TranscriptionEvent = {
  data: TranscriptionEventData;
} & Event;

export type TranslatedMessageEvent = {
  data: ChatLanguageMessage;
} & Event;
export type ChatMessageEvent = {
  data: ChatMessageData;
} & Event;
