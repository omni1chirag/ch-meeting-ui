export interface TranscriptionListResponse {
  transcriptionSegmentId: string;
  participantId: string;
  senderName: string;
  original: string;
  chatColor: string;
  sourceLanguage: string;
  translatedText?: string | null;
  targetLanguage?: string | null;
  timestamp?: number;
}

export interface History {
  transcriptionSegmentId: string;
  participantName: string;
  participantId: string;
  chatColor: string;
  isMine: boolean;
  audio_text: string;
  speak_at: number;
}
export interface SpeakingBubble {
  participantName: string;
  participantId: string;
  isMine: boolean;
  chatColor: string;
  audio_text: string;
  isSpeaking: boolean;
}

export interface SpeakingBlock {
  participantName: string;
  audio_text: string;
  speak_at: number;
  chatColor: string;
}
