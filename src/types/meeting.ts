/* =========================================================
   MEETING STATUS
========================================================= */

export interface MeetingStatus {
  label: string;
  value:
  | "SCHEDULED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "ON_HOLD"
  | "RESCHEDULED"
  | "NO_SHOW";
}

export type MeetingStatusEnum =
  | "SCHEDULED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "ON_HOLD"
  | "RESCHEDULED";

/* =========================================================
   PARTICIPANT
========================================================= */

export type ParticipantStatus =
  | "INVITED"
  | "ACCEPTED"
  | "TENTATIVE"
  | "DECLINED"
  | "JOINED"
  | "LEFT"
  | "REMOVED";

export type LobbyStatus = "IDLE" | "WAITING" | "APPROVED" | "REJECTED";

export interface MeetingParticipant {
  participantId: string;
  name: string;
  email?: string | null;
  isHost: boolean;
  status: ParticipantStatus;
  userId?: string;
  declineReason?: string | null;
}

/* =========================================================
   MEETING RESPONSE (GET /meetings/{id})
========================================================= */

export interface Meeting {
  meetingId: string;
  subject: string;

  hostId: string;
  hostName?: string;

  roomCode?: string | null;

  /** Current user’s participantId */
  participantId?: string;

  /* Schedule */
  scheduledStartTime: string; // ISO (OffsetDateTime)
  scheduledEndTime: string;
  actualStartTime?: string | null;
  actualEndTime?: string | null;

  /* Status */
  status: MeetingStatus;

  /* Audit */
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;

  /* meeting details */
  timezone: string;
  description?: string | null;
  maxParticipants: number;
  recordingEnabled: boolean;
  transcriptionEnabled: boolean;
  translationEnabled: boolean;
  reminderDurationMin: number;

  /* Derived */
  scheduledDuration?: string | null;
  actualDuration?: string | null;
  analysisExists?: boolean;
  cancellationReason?: string | null;
  noShowReasonCode?: string | null;
  noShowReasonText?: string | null;
  noShowMarkedByType?: string | null; // "User" | "System"
  noShowMarkedBy?: string | null;
  noShowMarkedAt?: string | null;
  gracePeriodUsedMin?: number | null;

  /* Participants */
  participants: MeetingParticipant[];
}

/* =========================================================
   FILTERS / PAGINATION
========================================================= */

export interface MeetingFilters {
  subject?: string;
  status?: MeetingStatus | "ALL";
  fromDate?: string; // YYYY-MM-DD
  toDate?: string;   // YYYY-MM-DD
  participantId?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

/* =========================================================
   ROOM / LOBBY RESPONSES
========================================================= */

export interface MeetingRoomResponse {
  meetingId: string;
  subject: string;
  description?: string;
  scheduledStartTime: string;
  scheduledEndTime: string;
  actualStartTime?: string;
  actualEndTime?: string;
  cancellationReason: string;
  duration?: string;
  meetingStatus: MeetingStatusEnum;
  status: MeetingStatusEnum;
  privateMeeting: boolean;
  timezone: string;
  roomCode: string;
  hostId: string;
  hostName: string;
  participantDetails?: ParticipantDetails;
}

export interface LobbyRoomResponse {
  meetingId: string;
  subject: string;
  description?: string;
  meetingStatus: MeetingStatusEnum;
  status: MeetingStatusEnum;
  privateMeeting: boolean;
  timezone: string;
  roomCode: string;
  participantDetails?: ParticipantDetails;
}

export interface ParticipantDetails {
  participantId: string;
  isHost: boolean;
  userFullName: string;
  userId: string;
  participantName?: string;
  email?: string;
  status: ParticipantStatus;
}

/* =========================================================
   JOIN / VALIDITY
========================================================= */

export interface JoinMeetingRequest {
  roomCode?: string | null;
  participantName?: string;
  participantId?: string;
  micEnabled?: boolean;
  camEnabled?: boolean;
}

export type MeetingValidityStatus =
  | { type: "loading" }
  | { type: "not_found" }
  | { type: "cancelled"; reason: string }
  | { type: "ended"; endedAt: string }
  | { type: "not_started"; startsAt: string }
  | { type: "active"; meeting: MeetingRoomResponse }
  | { type: "error"; message: string };

export interface JoinIntent {
  roomCode?: string | null;
  token?: string | null;
  participantId?: string;
  autoJoin: boolean;
  source?: string;
}

/* =========================================================
   CHAT / TRANSCRIPTION (UNCHANGED)
========================================================= */

export interface ChatMessage {
  meetingId: string | null;
  chatId: string;
  senderId: string;
  senderName: string;
  senderLanguage: string;
  message: string;
  sentAt: number;
  chatColor: string;
  translationNeeded?: boolean;
  translatedMessage?: string;
  translatedLanguage?: string;
  isTranslated?: boolean;
}

export interface ChatMessageData {
  meetingId: string | null;
  chatId: string;
  senderId: string;
  senderName: string;
  senderLanguage: string;
  message: string;
  sentAt: number;
  chatColor: string;
}

export interface ChatLanguageMessage {
  meetingId: string | null;
  chatId: string;
  translatedMessage: string;
  translatedLanguage: string;
}

/* =========================================================
   MISC
========================================================= */

export interface ParticipantBasicInfoResponse {
  participantId: string;
  email: string | null;
  participantName: string;
}

export interface ReferenceMeetingRequest {
  meetingId: string;
  subject: string;
  description: string;
  timezone: string;
  scheduledStartTime: string;
  duration: number;
  participantIds: string[];
}

export interface ParticipantLobbyInfo {
  participantId: string;
  participantName: string;
  email?: string;
  status: ParticipantStatus;
  host: boolean;
  lobbyStatus: LobbyStatus;
}

export interface MeetingDetails {
  meetingPassword?: string | null;
  timezone: string; // e.g. "UTC", "Asia/Kolkata"
  description?: string | null;
  maxParticipants?: number | null;
  recordingEnabled: boolean;
  transcriptionEnabled: boolean;
  translationEnabled: boolean;
  reminderDurationMin: number;
}