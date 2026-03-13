import { Meeting } from "@/types/meeting";

export type NoShowReasonCode =
  | "CLIENT_DID_NOT_JOIN"
  | "HOST_UNAVAILABLE"
  | "PARTICIPANT_UNAVAILABLE"
  | "TECHNICAL_ISSUE"
  | "SCHEDULING_ERROR"
  | "INTERNAL_CONFLICT"
  | "OTHER";

export type ActionProps = {
  readonly meeting: Meeting;
  readonly refresh?: () => void;
  readonly userId?: string;
  readonly className?: string;
};

export type NoShowPayload = {
  reasonCode: NoShowReasonCode;
  reasonText: string;
};
