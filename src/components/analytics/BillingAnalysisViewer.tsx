// components/analytics/BillingAnalysisViewer.tsx
import { CheckCircle2, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
  riskVariant,
  confidenceVariant,
} from "@/components/analytics/shared/AnalysisPrimitives";
import { ParticipantPerformanceViewer } from "./ParticipantPerformanceSection";

interface Props {
  readonly roleAnalysis: RoleAnalysisDto;
  readonly participants?: ParticipantPerformanceDto[];
}

export function BillingAnalysisViewer({ roleAnalysis, participants }: Props) {
  const sentiment = roleAnalysis.sentiment;
  const quality = roleAnalysis.quality;
  const metrics = roleAnalysis.metrics;
  const businessContext = roleAnalysis.businessContext;
  const pc = roleAnalysis.paymentCommitment;
  const da = roleAnalysis.denialAnalysis;
  const cr = roleAnalysis.complianceRiskAnalysis;
  const be = roleAnalysis.billingEntities;

  // Format key labels for billing entities
  const entityRows: [string, string | null | undefined, boolean][] = [
    ["Claim #", be?.claimNumber, true],
    ["Date of Service", be?.dateOfService, false],
    ["CPT Codes", be?.cptCodes, true],
    ["ICD Codes", be?.icdCodes, true],
    ["Auth #", be?.authorizationNumber, true],
    ["Insurance Payer", be?.insurancePayer, false],
    ["Payment Discussed", be?.paymentAmountDiscussed, false],
  ];

  return (
    <div className="space-y-5">

      {/* ── Score Rings ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ScoreRingCard
          title="Sentiment"
          tooltip="Overall emotional tone of the billing call"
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
          tooltip="Agent handling clarity and professionalism"
          gradientFrom="#60a5fa"
          gradientTo="#2563eb"
          value={(quality?.callScore ?? 0) * 10}
          label={
            <span className="text-sm font-bold text-foreground">
              {quality?.callScore ?? 0}/10
            </span>
          }
        />
        <ScoreRingCard
          title="Overall Score"
          tooltip="Overall effectiveness of the billing call"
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

      {/* ── Classification strip ── */}
      <StripRow
        items={[
          {
            label: "Classification",
            badge: roleAnalysis.callClassification ?? "Not mentioned",
            badgeVariant: "blue",
          },
          {
            label: "Agent Confidence",
            badge: sentiment?.agentConfidence ?? "Not mentioned",
            badgeVariant: confidenceVariant(sentiment?.agentConfidence ?? "Medium"),
          },
          {
            label: "Payer Cooperation",
            badge: sentiment?.payerCooperation ?? "Not mentioned",
            badgeVariant: confidenceVariant(sentiment?.payerCooperation ?? "Medium"),
          },
          {
            label: "Escalation Tension",
            badge: sentiment?.escalationTension ?? "Not mentioned",
            badgeVariant: riskVariant(sentiment?.escalationTension ?? "Low"),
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

      {/* ── Billing Entities + Denial Analysis ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Billing Entities" tooltip="Extracted claim and billing data points">
          {entityRows.map(([label, value, mono]) => (
            <InfoRow key={label} label={label} value={value ?? "Not mentioned"} mono={mono} />
          ))}
        </SectionCard>

        <SectionCard title="Denial Analysis" tooltip="Claim denial information if applicable">
          <div className="flex items-center gap-2 mb-4">
            {da?.denialDiscussed ? (
              <>
                <AlertCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm font-semibold text-red-600 dark:text-red-400">
                  Denial Discussed
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  No Denial
                </span>
              </>
            )}
          </div>
          {da?.denialDiscussed && (
            <div className="space-y-2">
              <InfoRow label="Category" value={da.denialReasonCategory} />
              <ProseBlock label="Details" value={da.denialDetails ?? "Not mentioned"} accent="red" />
            </div>
          )}
        </SectionCard>
      </div>

      {/* ── Payment Commitment ── */}
      <SectionCard title="Payment Commitment" tooltip="Commitments and follow-ups from the call">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              {pc?.commitmentDetected ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    Commitment Detected
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">No Commitment</span>
                </>
              )}
            </div>
            <InfoRow label="Payment Date" value={pc?.promisedPaymentDate} />
            <InfoRow label="Agreed Amount" value={pc?.agreedAmount} />
          </div>
          <div>
            <InfoRow label="Follow-up Required" value={pc?.followUpRequired} />
            <InfoRow label="Escalation Required" value={pc?.escalationRequired} />
          </div>
        </div>
      </SectionCard>

      {/* ── Action Items ── */}
      {roleAnalysis.tasks && roleAnalysis.tasks.length > 0 && (
        <SectionCard title="Action Items" tooltip="Next steps with owners and evidence">
          <div className="space-y-3">
            {roleAnalysis.tasks.map((item, i) => (
              <div
                key={i}
                className="rounded-lg border border-border bg-muted/30 px-4 py-3 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-foreground">{item.action}</p>
                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-transparent shrink-0 text-xs">
                    {item.owner}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground italic">
                  {item.evidence}
                  {item.timestampReference && item.timestampReference !== "Not mentioned" && (
                    <span className="ml-2 not-italic text-muted-foreground/70">
                      @ {item.timestampReference}
                    </span>
                  )}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* ── Compliance Risk + Business Context ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Compliance Risk" tooltip="Regulatory and documentation risk signals">
          <InfoRow label="PHI Risk" value={cr?.phiRisk} />
          <InfoRow label="Verification Gap" value={cr?.verificationGap} />
          <InfoRow label="Protocol Handling Issue" value={cr?.protocolHandlingIssue} />
          <InfoRow label="Documentation Gap" value={cr?.documentationGap} />
          <InfoRow label="Tone Risk" value={cr?.toneRisk} />
        </SectionCard>

        <SectionCard title="Business Context" tooltip="Account context and financial information">
          <div className="space-y-3">
            <InfoRow label="Account Status" value={businessContext?.accountStatus} />
            <InfoRow label="Budget" value={businessContext?.budget} />
            <InfoRow label="Deadlines" value={businessContext?.deadlines} />
            <InfoRow label="Resources" value={businessContext?.resources} />
          </div>
        </SectionCard>
      </div>

      {/* ── Call Quality Details ── */}
      <SectionCard title="Call Quality Details" tooltip="Evaluation of the agent's Call execution">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <ScoreMeter label="Call Quality" value={quality?.callScore ?? 0} />
          <ScoreMeter label="Q&A Handling" value={quality?.qaScore ?? 0} />
        </div>
        <ProseBlock label="Handling Notes" value={quality?.handlingNotes ?? "Not mentioned"} accent="blue" />
      </SectionCard>

      {/* ── Rep Performance ── */}
      {participants && participants.length > 0 && (
        <ParticipantPerformanceViewer participants={participants} />
      )}
    </div>
  );
}