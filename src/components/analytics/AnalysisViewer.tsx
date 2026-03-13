import { AnalysisApiData, AnalysisDomain } from "@/types/analytics";
import { SalesAnalysisViewer } from "./SalesAnalysisViewer";
import { HRAnalysisViewer } from "./HRAnalysisViewer";
import { SupportAnalysisViewer } from "./SupportAnalysisViewer";
import { BillingAnalysisViewer } from "./BillingAnalysisViewer";

interface AnalysisViewerProps {
  data: AnalysisApiData,
  domain: AnalysisDomain;
}

export function AnalysisViewer({ data, domain }: AnalysisViewerProps) {
  switch (domain) {
    case "SALES":
    case "GENERAL":
      return <SalesAnalysisViewer roleAnalysis={data.roleAnalysis} participants={data.participantPerformances} />;

    case "HR":
      return <HRAnalysisViewer roleAnalysis={data.roleAnalysis} participants={data.participantPerformances} />;

    case "SUPPORT":
      return <SupportAnalysisViewer roleAnalysis={data.roleAnalysis} participants={data.participantPerformances} />;

    case "BILLING":
      return <BillingAnalysisViewer roleAnalysis={data.roleAnalysis} participants={data.participantPerformances} />;

    default:
      return (
        <div className="text-center text-muted-foreground py-10 text-sm">
          Analysis not available
        </div>
      );
  }
}