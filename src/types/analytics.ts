import { MeetingStatus } from "./meeting";


// src/types/analytics.ts
export type CallType = "MEETING" | "UPLOAD";
export type AnalysisDomain = "SALES" | "HR" | "BILLING" | "SUPPORT" | "GENERAL";

export interface AnalysisApiEnvelope {
  data: AnalysisApiData;
}

export interface AnalysisApiData {
  infoDto: InfoDto;
  domain: AnalysisDomain;
  roleAnalysis: RoleAnalysisDto; // Shared component across SALES, HR, SUPPORT, etc.
  participantPerformances?: ParticipantPerformanceDto[];
  conversation?: ConversationLineDTO[];
}

export interface InfoDto {
  id: string;
  participantCount: number;
  timezone: string;

  // Upload fields
  title?: string | null;
  uploadedDate?: string | null;
  fileSize?: number | 0;
  fileType: string | "";
  mediaUrl: string | "";
  recordingDateTime?: string | null;
  recordingType?: string | null;
  organizationName?: string | null;
  omniParticipants?: string[];
  organizationParticipants?: string[];

  // Meeting fields (optional if meeting flow returns these)
  subject?: string | null;
  hostName?: string | null;
  scheduledStartTime?: string | null;
  scheduledEndTime?: string | null;
  actualStartTime?: string | null;
  actualEndTime?: string | null;
  status?: string | null;
  durationMinutes?: number | null;

  [k: string]: unknown;
}

// NEW sentiment label in your response: "Neutral" etc
export type SentimentLabel = "Positive" | "Neutral" | "Negative" | "Not mentioned";

export interface RoleAnalysisDto {
  sentiment?: {
    label?: SentimentLabel;
    score?: number; // 1–10
    agentConfidence?: string | null;
    payerCooperation?: string | null;
    escalationTension?: string | null;
  };

  quality?: {
    callScore?: number; // 1–10
    qaScore?: number;   // 1–10
    handlingNotes?: string | null;
  };

  metrics?: {
    overallScore?: number;         // 1–10
    confidenceScore?: number;      // can be 0..10 or 0..100 depending backend
    comprehensionPercent?: number; // 0–100
  };

  summary?: string | null;
  clientFeedback?: string | null;
  featureRequests?: string | null;

  businessContext?: {
    deadlines?: string | null;
    budget?: string | null;
    resources?: string | null;
    accountStatus?: string | null;
  };

  issueTracking?: {
    issues?: Array<{ title?: string; status?: string }>;
    missedCommitments?: string | null;
    repeatedIssues?: string | null;
    deadlines?: string | null;
  };

  swotAnalysis?: {
    strengths?: string | null;
    weaknesses?: string | null;
    opportunities?: string | null;
    threats?: string | null;
  };

  tasks?: Array<{
    action?: string | null;
    owner?: string | null;
    evidence?: string | null;
    timestampReference?: string | null;
  }>;

  // ─────────────────────────────────────────────────────────────────────────────
  // HR Specific Fields
  // ─────────────────────────────────────────────────────────────────────────────
  interviewSetupVerification?: {
    companyRepresentationAccuracy?: string | null;
    interviewScheduledConfirmation?: string | null;
    expectationsClearlyCommunicated?: string | null;
    evidence?: string | null;
  };
  candidateAssessment?: {
    roleFitAssessment?: string | null;
    englishCommunicationQuality?: string | null;
    communicationScore?: number | null;
    confidenceLevel?: string | null;
    clarityOfExplanations?: string | null;
    jobUnderstanding?: string | null;
  };
  skillAssessment?: {
    strengths?: string | null;
    gaps?: string | null;
    experienceRelevance?: string | null;
  };
  recommendation?: string | null;

  // ─────────────────────────────────────────────────────────────────────────────
  // SUPPORT Specific Fields
  // ─────────────────────────────────────────────────────────────────────────────
  emotionAnalysis?: {
    label?: string | null;
    evidence?: string | null;
  };
  dissatisfactionDetected?: boolean;
  churnRisk?: {
    riskLevel?: string | null;
    signals?: string[];
  };
  urgencyDetection?: {
    status?: string | null;
    details?: string | null;
  };
  opportunities?: {
    retention?: string | null;
    upsellCrossSell?: string | null;
    proactiveFix?: string | null;
    notes?: string | null;
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // BILLING Specific Fields
  // ─────────────────────────────────────────────────────────────────────────────
  callClassification?: string | null;
  billingEntities?: {
    claimNumber?: string | null;
    dateOfService?: string | null;
    cptCodes?: string | null;
    icdCodes?: string | null;
    authorizationNumber?: string | null;
    insurancePayer?: string | null;
    paymentAmountDiscussed?: string | null;
  };
  denialAnalysis?: {
    denialDiscussed?: boolean;
    denialReasonCategory?: string | null;
    denialDetails?: string | null;
  };
  paymentCommitment?: {
    commitmentDetected?: boolean;
    promisedPaymentDate?: string | null;
    agreedAmount?: string | null;
    followUpRequired?: string | null;
    escalationRequired?: string | null;
  };
  complianceRiskAnalysis?: {
    phiRisk?: string | null;
    verificationGap?: string | null;
    protocolHandlingIssue?: string | null;
    documentationGap?: string | null;
    toneRisk?: string | null;
  };
}

export interface ParticipantPerformanceDto {
  userId?: string | null;
  name?: string | null;

  sentimentLabel?: string | "Not mentioned";
  sentimentScore?: number | null;

  communicationClarity?: number | null;
  initiativeScore?: number | null;
  agendaControl?: number | null;
  responsiveness?: number | null;

  negatives?: string | null;
  tasksAssigned?: string | null;
  feedbackReceived?: string | null;
  qaHandlingNotes?: string | null;

  overallScore?: number | null;
  confidenceScore?: number | null;
  comprehensionPercent?: number | null;

  evidenceQuotes?: string[] | null;
}

// conversation currently empty in your new response, but type kept for future
export interface ConversationLineDTO {
  speaker?: string;
  text?: string;
  startMs?: number;
  endMs?: number;
  start?: string;
  end?: string;
}

export interface MeetingInfo {
  meetingId: string;
  subject: string;
  hostName: string;
  scheduledStartTime: string;
  scheduledEndTime: string;
  actualStartTime: string | null;
  actualEndTime: string | null;
  status: MeetingStatus;
  durationMinutes: number | null;
  participantCount: number;
  timezone: string;
  title: string;
  uploadedDate: string;
  fileSize: number;
  fileType: string;
  mediaUrl: string;
  recordingDateTime: string;
  recordingType: string;
  organizationName: string;
  organizationParticipants: string[];
  omniParticipants: string[];
}

export type AnalysisPayload = AnalysisApiData;

export interface AnalysisResponse {
  meetingInfo: MeetingInfo;
  conversation: ConversationLineDTO[];
  analysis: AnalysisPayload;
}