// components/analytics/HRAnalysisViewer.tsx
import { AlertTriangle } from "lucide-react";
import type { ParticipantPerformanceDto, RoleAnalysisDto } from "@/types/analytics";
import {
  ScoreRingCard,
  SectionCard,
  ScoreMeter,
  InfoRow,
  ProseBlock,
  StatusBadge,
  StripRow,
  sentimentVariant,
  confidenceVariant,
} from "@/components/analytics/shared/AnalysisPrimitives";
import { ParticipantPerformanceViewer } from "./ParticipantPerformanceSection";

interface Props {
  readonly roleAnalysis: RoleAnalysisDto;
  readonly participants?: ParticipantPerformanceDto[];
}

function recommendationVariant(rec: string | null | undefined) {
  if (rec === "Proceed") return "green";
  if (rec === "Reject") return "red";
  if (rec === "Hold") return "amber";
  return "gray" as const;
}

export function HRAnalysisViewer({ roleAnalysis, participants }: Props) {
  const ca = roleAnalysis.candidateAssessment;
  const iq = roleAnalysis.quality;
  const ss = roleAnalysis.skillAssessment;
  const sv = roleAnalysis.interviewSetupVerification;
  const sentiment = roleAnalysis.sentiment;
  const metrics = roleAnalysis.metrics;

  const hasRedFlags =
    (roleAnalysis.issueTracking?.issues?.length ?? 0) > 0;

  return (
    <div className="space-y-5">

      {/* ── Score Rings ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ScoreRingCard
          title="Sentiment"
          tooltip="Overall emotional tone of the interview"
          gradientFrom="#f59e0b"
          gradientTo="#d97706"
          value={(sentiment?.score ?? 0) * 10}
          label={
            <StatusBadge
              label={sentiment?.label ?? "Not mentioned"}
              variant={sentimentVariant(sentiment?.label ?? "Not mentioned")}
            />
          }
        />
        <ScoreRingCard
          title="Call Quality"
          tooltip="Overall quality and structure of the interview"
          gradientFrom="#60a5fa"
          gradientTo="#2563eb"
          value={(iq?.callScore ?? 0) * 10}
          label={
            <span className="text-sm font-bold text-foreground">
              {iq?.callScore ?? 0}/10
            </span>
          }
        />
        <ScoreRingCard
          title="Communication"
          tooltip="Candidate's communication clarity and effectiveness"
          gradientFrom="#c084fc"
          gradientTo="#9333ea"
          value={(ca?.communicationScore ?? 0) * 10}
          label={
            <span className="text-sm font-bold text-foreground">
              {ca?.communicationScore ?? 0}/10
            </span>
          }
        />
        <ScoreRingCard
          title="Comprehension"
          tooltip="% of American professionals who would fully understand the candidate's spoken English"
          gradientFrom="#2dd4bf"
          gradientTo="#0d9488"
          value={metrics?.comprehensionPercent ?? 0}
          label={
            <span className="text-sm font-bold text-foreground">
              {metrics?.comprehensionPercent ?? 0}%
            </span>
          }
        />
      </div>

      {/* ── Decision Strip ── */}
      <StripRow
        items={[
          {
            label: "Recommendation",
            badge: roleAnalysis.recommendation ?? "Not mentioned",
            badgeVariant: recommendationVariant(roleAnalysis.recommendation),
          },
          {
            label: "Confidence Score",
            value: `${metrics?.confidenceScore ?? 0}/10`,
          },
          {
            label: "Candidate Confidence",
            badge: ca?.confidenceLevel ?? "Not mentioned",
            badgeVariant: confidenceVariant(ca?.confidenceLevel ?? "Medium"),
          },
        ]}
      />

      {/* ── Summary ── */}
      <SectionCard title="Interview Summary" tooltip="Factual 2–3 sentence summary">
        <p className="text-sm text-muted-foreground leading-relaxed">{roleAnalysis.summary}</p>
      </SectionCard>

      {/* ── Candidate Assessment + Setup Verification ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Candidate Assessment" tooltip="Evaluation of candidate performance">
          <div className="mb-4">
            <ScoreMeter label="Communication Score" value={ca?.communicationScore ?? 0} />
          </div>
          <InfoRow label="Role Fit" value={ca?.roleFitAssessment} tooltip="Fit based on transcript evidence" />
          <InfoRow label="Job Understanding" value={ca?.jobUnderstanding} tooltip="How well the candidate understood the role" />
          <InfoRow label="Clarity" value={ca?.clarityOfExplanations} tooltip="Clarity of candidate's explanations" />
          <InfoRow label="English Quality" value={ca?.englishCommunicationQuality} />
        </SectionCard>

        <SectionCard title="Setup Verification" tooltip="Was the interview properly set up and communicated?">
          <InfoRow label="Company Rep" value={sv?.companyRepresentationAccuracy} />
          <InfoRow label="Scheduled" value={sv?.interviewScheduledConfirmation} />
          <InfoRow label="Expectations" value={sv?.expectationsClearlyCommunicated} />
          <div className="pt-3">
            <ProseBlock label="Evidence" value={sv?.evidence ?? "Not mentioned"} accent="gray" />
          </div>
        </SectionCard>
      </div>

      {/* ── Skill Assessment ── */}
      <SectionCard title="Skill Assessment" tooltip="Strengths, gaps, and experience relevance">
        <div className="space-y-3">
          <ProseBlock label="Strengths" value={ss?.strengths ?? "Not mentioned"} accent="green" />
          <ProseBlock label="Gaps" value={ss?.gaps ?? "Not mentioned"} accent="red" />
          <ProseBlock label="Experience Relevance" value={ss?.experienceRelevance ?? "Not mentioned"} accent="blue" />
        </div>
      </SectionCard>

      {/* ── Interview Quality + Red Flags ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Interview Quality" tooltip="Evaluation of the interviewer's structure and execution">
          <div className="space-y-3 mb-4">
            <ScoreMeter label="Call Quality" value={iq?.callScore ?? 0} />
            <ScoreMeter label="Q&A Handling" value={iq?.qaScore ?? 0} />
          </div>
          <ProseBlock label="Interviewer Notes" value={iq?.handlingNotes ?? "Not mentioned"} accent="blue" />
        </SectionCard>

        <div className="space-y-5">
          {hasRedFlags && (
            <SectionCard title="Red Flags" tooltip="Concerns or risks identified during the interview">
              <ul className="space-y-2">
                {roleAnalysis.issueTracking?.issues?.map((flag, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/20 rounded-lg px-3 py-2"
                  >
                    <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                    {flag.title ?? "Unknown issue"}
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}
        </div>
      </div>

      {/* ── Rep Performance ── */}
      {participants && participants.length > 0 && (
        <ParticipantPerformanceViewer participants={participants} />
      )}
    </div>
  );
}