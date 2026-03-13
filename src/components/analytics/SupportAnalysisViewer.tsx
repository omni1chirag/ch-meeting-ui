import { AlertTriangle, TrendingUp, RefreshCcw, Clock } from "lucide-react";
import type { ParticipantPerformanceDto, RoleAnalysisDto } from "@/types/analytics";
import {
  ScoreRingCard,
  SectionCard,
  ScoreMeter,
  InfoRow,
  SwotQuad,
  ProseBlock,
  StatusBadge,
  StripRow,
  sentimentVariant,
  riskVariant,
} from "@/components/analytics/shared/AnalysisPrimitives";
import { ParticipantPerformanceViewer } from "./ParticipantPerformanceSection";

interface Props {
  readonly roleAnalysis: RoleAnalysisDto;
  readonly participants?: ParticipantPerformanceDto[];
}

const EMOTION_VARIANT: Record<string, "green" | "amber" | "red" | "gray"> = {
  Calm: "green",
  Neutral: "gray",
  Frustrated: "amber",
  Angry: "red",
};

export function SupportAnalysisViewer({ roleAnalysis, participants }: Props) {
  const bi = roleAnalysis.businessContext;
  const cq = roleAnalysis.quality;
  const opp = roleAnalysis.opportunities;
  const sentiment = roleAnalysis.sentiment;
  const metrics = roleAnalysis.metrics;

  const hasChurnSignals = (roleAnalysis.churnRisk?.signals?.length ?? 0) > 0;
  const hasRepeatedComplaints =
    roleAnalysis.issueTracking?.repeatedIssues && roleAnalysis.issueTracking.repeatedIssues !== "Not mentioned";
  const hasMissedCommitments =
    roleAnalysis.issueTracking?.missedCommitments && roleAnalysis.issueTracking.missedCommitments !== "Not mentioned";

  return (
    <div className="space-y-5">

      {/* ── Score Rings ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ScoreRingCard
          title="Sentiment"
          tooltip="Overall emotional tone of the support call"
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
          tooltip="Agent clarity and handling professionalism"
          gradientFrom="#60a5fa"
          gradientTo="#2563eb"
          value={(cq?.callScore ?? 0) * 10}
          label={
            <span className="text-sm font-bold text-foreground">
              {cq?.callScore ?? 0}/10
            </span>
          }
        />
        <ScoreRingCard
          title="Overall Score"
          tooltip="Overall effectiveness of the support interaction"
          gradientFrom="#c084fc"
          gradientTo="#9333ea"
          value={(metrics?.overallScore ?? 0) * 10}
          label={
            <span className="text-sm font-bold text-foreground">
              {metrics?.overallScore ?? 0}/10
            </span>
          }
        />
        <ScoreRingCard
          title="Comprehension"
          tooltip="% of American professionals who would fully understand the agent's spoken English"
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

      {/* ── Alert Strip ── */}
      <StripRow
        items={[
          {
            label: "Customer Emotion",
            badge: roleAnalysis.emotionAnalysis?.label ?? "Not mentioned",
            badgeVariant:
              EMOTION_VARIANT[roleAnalysis.emotionAnalysis?.label ?? "Neutral"] ?? "gray",
          },
          {
            label: "Churn Risk",
            badge: roleAnalysis.churnRisk?.riskLevel ?? "Not mentioned",
            badgeVariant: riskVariant(roleAnalysis.churnRisk?.riskLevel ?? "Low"),
          },
          {
            label: "Dissatisfaction",
            badge: roleAnalysis.dissatisfactionDetected ? "Detected" : "Not Detected",
            badgeVariant: roleAnalysis.dissatisfactionDetected ? "red" : "green",
          },
          {
            label: "Urgency",
            badge: roleAnalysis.urgencyDetection?.status ?? "Not detected",
            badgeVariant:
              roleAnalysis.urgencyDetection?.status === "Detected" ? "amber" : "green",
          },
          {
            label: "Confidence",
            value: `${metrics?.confidenceScore ?? 0}/10`,
          },
        ]}
      />

      {/* ── Summary ── */}
      <SectionCard title="Summary" tooltip="Factual 2–3 sentence call summary">
        <p className="text-sm text-muted-foreground leading-relaxed">{roleAnalysis.summary}</p>
      </SectionCard>

      {/* ── Risk Signals (conditional dynamic grid) ── */}
      {(hasChurnSignals || hasRepeatedComplaints || hasMissedCommitments) && (() => {
        const activeCount = [hasChurnSignals, hasRepeatedComplaints, hasMissedCommitments].filter(Boolean).length;
        const gridColsClass = activeCount === 1 ? 'lg:grid-cols-1' : activeCount === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3';
        
        return (
          <div className={`grid grid-cols-1 ${gridColsClass} gap-4`}>
            {hasChurnSignals && (
              <SectionCard title="Churn Signals" tooltip="Customer statements indicating risk of leaving">
                <ul className="space-y-2">
                  {roleAnalysis.churnRisk?.signals?.map((s, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/20 rounded-lg px-3 py-2"
                    >
                      <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            )}

            {hasRepeatedComplaints && (
              <SectionCard title="Repeated Complaints" tooltip="Issues mentioned more than once">
                <ul className="space-y-2">
                  {roleAnalysis.issueTracking?.repeatedIssues?.split(",")?.map((issue, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 rounded-lg px-3 py-2"
                    >
                      <RefreshCcw className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                      {issue}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            )}

            {hasMissedCommitments && (
              <SectionCard title="Missed Commitments" tooltip="Promises that were not fulfilled">
                <div className="space-y-3">
                  <div className="flex items-start gap-2 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/20 rounded-lg px-3 py-2">
                    <Clock className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                    {roleAnalysis.issueTracking?.missedCommitments}
                  </div>
                  {roleAnalysis.urgencyDetection?.status === "Detected" && (
                    <ProseBlock
                      label="Urgency Details"
                      value={roleAnalysis.urgencyDetection?.details ?? "Not mentioned"}
                      accent="red"
                    />
                  )}
                </div>
              </SectionCard>
            )}
          </div>
        );
      })()}

      {/* ── Business Intelligence + Opportunities ── */}
      <div className={`grid grid-cols-1 ${opp ? 'lg:grid-cols-2' : ''} gap-5`}>
        <SectionCard title="Business Intelligence" tooltip="Key signals extracted from the support call">
          <InfoRow label="Deadlines" value={bi?.deadlines} tooltip="Key dates or follow-ups" />
          <InfoRow label="Budget" value={bi?.budget} tooltip="Billing, refunds, affordability" />
          <InfoRow label="Resources" value={bi?.resources} tooltip="Systems or services referenced" />
          <InfoRow label="Client Feedback" value={roleAnalysis.clientFeedback} tooltip="Explicit feedback from client" />
          <InfoRow label="Feature Requests" value={roleAnalysis.featureRequests} tooltip="Explicit feature requests" />
        </SectionCard>

        {opp && (
          <SectionCard title="Opportunities" tooltip="Retention, upsell, and proactive fix signals">
            <div className="space-y-1 mb-4">
              {[
                { label: "Retention", val: opp.retention, Icon: AlertTriangle },
                { label: "Upsell / Cross-sell", val: opp.upsellCrossSell, Icon: TrendingUp },
                { label: "Proactive Fix", val: opp.proactiveFix, Icon: RefreshCcw },
              ].map(({ label, val, Icon }) => (
                <div
                  key={label}
                  className="flex items-center justify-between py-2 border-b border-border last:border-0"
                >
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </div>
                  <StatusBadge
                    label={val ?? "Not mentioned"}
                    variant={val === "Detected" ? "amber" : "gray"}
                  />
                </div>
              ))}
            </div>
            {opp.notes && opp.notes !== "Not detected" && (
              <p className="text-xs text-muted-foreground bg-muted/50 rounded-md px-3 py-2 leading-relaxed">
                {opp.notes}
              </p>
            )}
          </SectionCard>
        )}
      </div>

      {/* ── Emotion Evidence ── */}
      {roleAnalysis.emotionAnalysis?.evidence && (
        <SectionCard title="Emotion Evidence" tooltip="Transcript evidence for the detected customer emotion">
          <ProseBlock
            label={`Customer Emotion: ${roleAnalysis.emotionAnalysis?.label ?? "Not mentioned"}`}
            value={roleAnalysis.emotionAnalysis?.evidence ?? "Not mentioned"}
            accent="amber"
          />
        </SectionCard>
      )}

      {/* ── SWOT ── */}
      <SectionCard title="SWOT Analysis" tooltip="Strategic analysis of the support interaction">
        <SwotQuad
          strengths={roleAnalysis.swotAnalysis?.strengths ?? ""}
          weaknesses={roleAnalysis.swotAnalysis?.weaknesses ?? ""}
          opportunities={roleAnalysis.swotAnalysis?.opportunities ?? ""}
          threats={roleAnalysis.swotAnalysis?.threats ?? ""}
        />
      </SectionCard>

      {/* ── Tasks ── */}
      <SectionCard title="Tasks & Action Items" tooltip="Next steps extracted">
        {roleAnalysis.tasks && roleAnalysis.tasks.length > 0 ? (
          <div className="space-y-3">
            {roleAnalysis.tasks.map((t, idx) => (
              <ProseBlock
                key={`${t.action ?? "task"}-${idx}`}
                label={t.action ?? "Not mentioned"}
                value={[
                  t.owner ? `Owner: ${t.owner}` : "",
                  t.evidence ? `Evidence: ${t.evidence}` : "",
                  t.timestampReference ? `Time: ${t.timestampReference}` : "",
                ].filter(Boolean).join(" | ") || "Not mentioned"}
                accent="green"
              />
            ))}
          </div>
        ) : (
          <ProseBlock label="Tasks Assigned" value="Not mentioned" accent="green" />
        )}
      </SectionCard>

      {/* ── Call Quality Details ── */}
      <SectionCard title="Call Quality Details" tooltip="Evaluation of the agent's Call execution">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <ScoreMeter label="Call Quality" value={cq?.callScore ?? 0} />
          <ScoreMeter label="Q&A Handling" value={cq?.qaScore ?? 0} />
        </div>
        <ProseBlock label="Handling Notes" value={cq?.handlingNotes ?? "Not mentioned"} accent="blue" />
      </SectionCard>

      {/* ── Rep Performance ── */}
      {participants && participants.length > 0 && (
        <ParticipantPerformanceViewer participants={participants} />
      )}
    </div>
  );
}