// // components/analytics/SalesAnalysisViewer.tsx
// import type { RoleAnalysisSalesDto, SalesAnalysis, ScoresDto } from "@/types/analytics";
// import {
//   ScoreRingCard,
//   SectionCard,
//   ScoreMeter,
//   InfoRow,
//   SwotQuad,
//   ProseBlock,
//   StatusBadge,
//   sentimentVariant,
// } from "@/components/analytics/shared/AnalysisPrimitives";

// // interface Props {
// //   readonly data: SalesAnalysis;
// // }

// interface Props {
//   readonly roleAnalysis: RoleAnalysisSalesDto;
//   readonly scores: ScoresDto;
// }

// export function SalesAnalysisViewer({ roleAnalysis, scores }: Props) {
//   const hasIssues = [
//     data.missed_deadlines,
//     data.missed_tasks,
//     data.errors_identified,
//     data.repeat_problems,
//   ].some((v) => v && v !== "Not mentioned");

//   return (
//     <div className="space-y-5">

//       {/* ── Score Rings ── */}
//       <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
//         <ScoreRingCard
//           title="Sentiment"
//           tooltip="Overall emotional tone of the call (1 = very negative, 10 = very positive)"
//           gradientFrom="#f59e0b"
//           gradientTo="#d97706"
//           value={data.sentiment_score * 10}
//           label={
//             <StatusBadge
//               label={data.sentiment_label}
//               variant={sentimentVariant(data.sentiment_label)}
//             />
//           }
//         />
//         <ScoreRingCard
//           title="Call Quality"
//           tooltip="Clarity and professionalism rating of the call"
//           gradientFrom="#60a5fa"
//           gradientTo="#2563eb"
//           value={data.call_quality_score * 10}
//           label={
//             <span className="text-sm font-bold text-foreground">
//               {data.call_quality_score}/10
//             </span>
//           }
//         />
//         <ScoreRingCard
//           title="Overall Score"
//           tooltip="Overall effectiveness of the conversation"
//           gradientFrom="#c084fc"
//           gradientTo="#9333ea"
//           value={data.overall_score * 10}
//           label={
//             <span className="text-sm font-bold text-foreground">
//               {data.overall_score}/10
//             </span>
//           }
//         />
//         <ScoreRingCard
//           title="Comprehension"
//           tooltip="% of American professionals who would fully understand the rep's spoken English"
//           gradientFrom="#2dd4bf"
//           gradientTo="#0d9488"
//           value={data.comprehension_percent}
//           label={
//             <span className="text-sm font-bold text-foreground">
//               {data.comprehension_percent}%
//             </span>
//           }
//         />
//       </div>

//       {/* ── Summary ── */}
//       <SectionCard title="Summary" tooltip="2–3 sentence overview of the call">
//         <p className="text-sm text-muted-foreground leading-relaxed">{data.summary}</p>
//       </SectionCard>

//       {/* ── Business Intelligence + SWOT ── */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
//         <SectionCard
//           title="Business Intelligence"
//           tooltip="Key commercial signals extracted from the call"
//         >
//           <InfoRow label="Deadlines"        value={data.deadlines}        tooltip="Key dates, follow-ups, or urgency indicators" />
//           <InfoRow label="Budget"           value={data.budget}           tooltip="Pricing, ROI, or affordability discussion" />
//           <InfoRow label="Resources"        value={data.resources}        tooltip="Current systems or integrations mentioned" />
//           <InfoRow label="Negatives"        value={data.negatives}        tooltip="Explicit pain points or objections" />
//           <InfoRow label="Client Feedback"  value={data.client_feedback}  tooltip="Explicit reactions to OmniMD / OmniOne" />
//           <InfoRow label="Feature Requests" value={data.feature_requests} tooltip="Explicitly requested features" />
//         </SectionCard>

//         <SectionCard title="SWOT Analysis" tooltip="Strategic analysis of the meeting conversation">
//           <SwotQuad
//             strengths={data.swot_analysis.strengths}
//             weaknesses={data.swot_analysis.weaknesses}
//             opportunities={data.swot_analysis.opportunities}
//             threats={data.swot_analysis.threats}
//           />
//         </SectionCard>
//       </div>

//       {/* ── Tasks ── */}
//       <SectionCard title="Tasks & Action Items" tooltip="Next steps assigned during the call">
//         <ProseBlock
//           label="Tasks Assigned"
//           value={data.tasks_assigned}
//           accent="green"
//         />
//       </SectionCard>

//       {/* ── Rep Performance ── */}
//       <SectionCard
//         title="Rep Performance"
//         tooltip="Evaluation of the sales rep's call execution"
//       >
//         <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
//           <ScoreMeter
//             label="Call Quality"
//             value={data.call_quality_score}
//             tooltip="Clarity and professionalism"
//           />
//           <ScoreMeter
//             label="Rep Explanation"
//             value={data.rep_explanation_score}
//             tooltip="Clarity and depth of product explanation"
//           />
//           <ScoreMeter
//             label="Q&A Handling"
//             value={data.qa_handling_score}
//             tooltip="Quality of responses to client questions"
//           />
//         </div>
//         <div className="space-y-3">
//           <ProseBlock label="Call Quality Notes"    value={data.call_quality_notes}    accent="blue"   />
//           <ProseBlock label="Rep Explanation Notes" value={data.rep_explanation_notes} accent="purple" />
//           <ProseBlock label="Q&A Handling Notes"    value={data.qa_handling_notes}     accent="teal"   />
//         </div>
//       </SectionCard>

//       {/* ── Issues Detected (conditional) ── */}
//       {hasIssues && (
//         <SectionCard
//           title="Issues Detected"
//           tooltip="Missed commitments or errors found in the call"
//         >
//           <InfoRow label="Missed Deadlines"  value={data.missed_deadlines}   />
//           <InfoRow label="Missed Tasks"      value={data.missed_tasks}        />
//           <InfoRow label="Errors Identified" value={data.errors_identified}   />
//           <InfoRow label="Repeat Problems"   value={data.repeat_problems}     />
//         </SectionCard>
//       )}
//     </div>
//   );
// }


import type { ParticipantPerformanceDto, RoleAnalysisDto, SentimentLabel } from "@/types/analytics";
import {
  ScoreRingCard,
  SectionCard,
  ScoreMeter,
  InfoRow,
  SwotQuad,
  ProseBlock,
  StatusBadge,
  sentimentVariant,
} from "@/components/analytics/shared/AnalysisPrimitives";
import { ParticipantPerformanceViewer } from "./ParticipantPerformanceSection";

interface Props {
  readonly roleAnalysis: RoleAnalysisDto;
  readonly participants?: ParticipantPerformanceDto[];
}

const NM = "Not mentioned";

function s(v?: string | null) {
  return v && v.trim().length ? v : NM;
}

function n(v?: number | null, fallback = 0) {
  return typeof v === "number" && !Number.isNaN(v) ? v : fallback;
}

// confidenceScore sometimes comes 0..100; normalize to 0..10 for meters
function confidenceTo10(raw: number) {
  if (raw > 10) return Math.round((raw / 10) * 10) / 10;
  return raw;
}

export function SalesAnalysisViewer({ roleAnalysis, participants }: Props) {
  const sentimentLabel: SentimentLabel = (roleAnalysis.sentiment?.label ?? "Not mentioned") as SentimentLabel;
  const sentimentScore10 = n(roleAnalysis.sentiment?.score, 0);

  const callScore10 = n(roleAnalysis.quality?.callScore, 0);
  const qaScore10 = n(roleAnalysis.quality?.qaScore, 0);

  const overallScore10 = n(roleAnalysis.metrics?.overallScore, 0);
  const comprehension = n(roleAnalysis.metrics?.comprehensionPercent, 0);

  const confRaw = n(roleAnalysis.metrics?.confidenceScore, 0);
  const confidence10 = confidenceTo10(confRaw);

  const hasIssues =
    (roleAnalysis.issueTracking?.issues?.length ?? 0) > 0 ||
    s(roleAnalysis.issueTracking?.missedCommitments) !== NM ||
    s(roleAnalysis.issueTracking?.repeatedIssues) !== NM;

  return (
    <div className="space-y-5">
      {/* Score Rings */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ScoreRingCard
          title="Overall Sentiment"
          tooltip="Tone score (1–10)"
          gradientFrom="#f59e0b"
          gradientTo="#d97706"
          value={sentimentScore10 * 10}
          label={<StatusBadge label={sentimentLabel} variant={sentimentVariant(sentimentLabel)} />}
        />

        <ScoreRingCard
          title="Overall Call Score"
          tooltip="Call quality (1–10)"
          gradientFrom="#60a5fa"
          gradientTo="#2563eb"
          value={callScore10 * 10}
          label={<span className="text-sm font-bold text-foreground">{callScore10}/10</span>}
        />

        <ScoreRingCard
          title="Overall Score"
          tooltip="Overall effectiveness (1–10)"
          gradientFrom="#c084fc"
          gradientTo="#9333ea"
          value={overallScore10 * 10}
          label={<span className="text-sm font-bold text-foreground">{overallScore10}/10</span>}
        />

        <ScoreRingCard
          title="Overall Comprehension"
          tooltip="% understood by American professionals"
          gradientFrom="#2dd4bf"
          gradientTo="#0d9488"
          value={comprehension}
          label={<span className="text-sm font-bold text-foreground">{comprehension}%</span>}
        />
      </div>

      {/* Summary */}
      <SectionCard title="Summary" tooltip="Overview of the call">
        <p className="text-sm text-muted-foreground leading-relaxed">{s(roleAnalysis.summary)}</p>
      </SectionCard>

      {/* Business Intelligence + SWOT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Business Intelligence" tooltip="Key signals extracted">
          <InfoRow label="Deadlines" value={s(roleAnalysis.businessContext?.deadlines)} />
          <InfoRow label="Budget" value={s(roleAnalysis.businessContext?.budget)} />
          <InfoRow label="Resources" value={s(roleAnalysis.businessContext?.resources)} />
          <InfoRow label="Client Feedback" value={s(roleAnalysis.clientFeedback)} />
          <InfoRow label="Feature Requests" value={s(roleAnalysis.featureRequests)} />
          <InfoRow label="Handling Notes" value={s(roleAnalysis.quality?.handlingNotes)} />
        </SectionCard>

        <SectionCard title="SWOT Analysis" tooltip="Strategic analysis">
          <SwotQuad
            strengths={s(roleAnalysis.swotAnalysis?.strengths)}
            weaknesses={s(roleAnalysis.swotAnalysis?.weaknesses)}
            opportunities={s(roleAnalysis.swotAnalysis?.opportunities)}
            threats={s(roleAnalysis.swotAnalysis?.threats)}
          />
        </SectionCard>
      </div>

      {/* Tasks */}
      <SectionCard title="Tasks & Action Items" tooltip="Next steps extracted">
        {roleAnalysis.tasks && roleAnalysis.tasks.length > 0 ? (
          <div className="space-y-3">
            {roleAnalysis.tasks.map((t, idx) => (
              <ProseBlock
                key={`${t.action ?? "task"}-${idx}`}
                label={s(t.action)}
                value={[
                  t.owner ? `Owner: ${t.owner}` : "",
                  t.evidence ? `Evidence: ${t.evidence}` : "",
                  t.timestampReference ? `Time: ${t.timestampReference}` : "",
                ].filter(Boolean).join(" | ") || NM}
                accent="green"
              />
            ))}
          </div>
        ) : (
          <ProseBlock label="Tasks Assigned" value={NM} accent="green" />
        )}
      </SectionCard>

      {/* Call Quality Details */}
      <SectionCard title="Call Quality Details" tooltip="Evaluation of the agent's Call execution">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <ScoreMeter label="Call Quality" value={callScore10} />
          <ScoreMeter label="Q&A Handling" value={qaScore10} />
        </div>
      </SectionCard>

      {/* Rep Performance */}
      {participants && participants.length > 0 && (
        <ParticipantPerformanceViewer participants={participants} />
      )}

      {/* Issues */}
      {hasIssues && (
        <SectionCard title="Issues Detected" tooltip="Missed / repeated / tracked issues">
          <InfoRow
            label="Issues"
            value={
              roleAnalysis.issueTracking?.issues && roleAnalysis.issueTracking.issues.length > 0
                ? roleAnalysis.issueTracking.issues.map(i => `${i.title ?? NM} (${i.status ?? NM})`).join(", ")
                : NM
            }
          />
          <InfoRow label="Missed Commitments" value={s(roleAnalysis.issueTracking?.missedCommitments)} />
          <InfoRow label="Repeated Issues" value={s(roleAnalysis.issueTracking?.repeatedIssues)} />
        </SectionCard>
      )}
    </div>
  );
}