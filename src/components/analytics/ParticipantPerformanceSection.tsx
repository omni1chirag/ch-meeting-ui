import type { ParticipantPerformanceDto } from "@/types/analytics";
import {
  SectionCard,
  ScoreMeter,
  ProseBlock,
  StatusBadge,
  sentimentVariant,
} from "@/components/analytics/shared/AnalysisPrimitives";

interface Props {
  readonly participants: ParticipantPerformanceDto[];
}

const NM = "Not mentioned";

function s(v?: string | null) {
  return v && v.trim().length ? v : NM;
}

function n(v?: number | null, fallback = 0) {
  return typeof v === "number" && !Number.isNaN(v) ? v : fallback;
}

export function ParticipantPerformanceViewer({ participants }: Props) {
  if (!participants || participants.length === 0) return null;

  return (
    <SectionCard title="Participant Performance" tooltip="Individual performance breakdown">
      <div className="space-y-6">
        {participants.map((p, idx) => (
          <div key={`${p.name}-${idx}`} className="border rounded-lg p-4 space-y-4 bg-muted/30">
            
            {/* Header */}
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">{p.name ?? "Unknown"}</h3>
              <StatusBadge
                label={p.sentimentLabel ?? NM}
                variant={sentimentVariant(p.sentimentLabel)}
              />
            </div>

            {/* Score Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <ScoreMeter label="Overall" value={n(p.overallScore)} />
              <ScoreMeter label="Clarity" value={n(p.communicationClarity)} />
              <ScoreMeter label="Initiative" value={n(p.initiativeScore)} />
              <ScoreMeter label="Agenda Control" value={n(p.agendaControl)} />
              <ScoreMeter label="Responsiveness" value={n(p.responsiveness)} />
              <ScoreMeter label="Confidence" value={n(p.confidenceScore)} />
            </div>

            {/* Qualitative Insights */}
            <div className="space-y-2">
              <ProseBlock label="Negatives" value={s(p.negatives)} accent="red" />
              <ProseBlock label="Tasks Assigned" value={s(p.tasksAssigned)} accent="green" />
              <ProseBlock label="Feedback Received" value={s(p.feedbackReceived)} accent="blue" />
              <ProseBlock label="Q&A Handling Notes" value={s(p.qaHandlingNotes)} accent="blue" />
            </div>

            {/* Evidence */}
            {p.evidenceQuotes && p.evidenceQuotes.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Evidence Quotes</p>
                <ul className="list-disc list-inside text-sm text-muted-foreground">
                  {p.evidenceQuotes.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
    </SectionCard>
  );
}