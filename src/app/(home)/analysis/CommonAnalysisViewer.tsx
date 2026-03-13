"use client";

import { useEffect, useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, AlertCircle, Info, Captions, LineChart } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

import { fetchAnalysis } from "@/services/analytics.service";
import type { AnalysisApiData, AnalysisDomain, ConversationLineDTO } from "@/types/analytics";

import { MeetingAnalysisHeader } from "@/components/analytics/MeetingAnalysisHeader";
import TranscriptPlayer from "./TranscriptPlayer";
import { AnalysisViewer } from "@/components/analytics/AnalysisViewer";

type Props = {
  id: string;
  type: "MEETING" | "UPLOAD";
};

type TranscriptLine = {
  id: string;
  speaker: string;
  time: string;
  text: string;
};

export default function CommonAnalysisViewer({ id, type }: Props) {
  const [data, setData] = useState<AnalysisApiData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const DOMAIN_TAB_LABEL: Record<AnalysisDomain, string> = {
    SALES: "Sales Analysis",
    HR: "Interview Analysis",
    BILLING: "Billing Analysis",
    SUPPORT: "Support Analysis",
    GENERAL: "General Analysis",
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetchAnalysis(type, id);
        setData(res);
      } catch (e: unknown) {
        if (e instanceof Error) {
          setError(e.message || "Failed to load analysis");
        }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, type]);

  const transcriptLines: TranscriptLine[] = useMemo(() => {
    const conversation = data?.conversation || [];

    return conversation.map((item: ConversationLineDTO, index: number) => ({
      id: String(index + 1),
      speaker: item?.speaker || "Unknown",
      time: item?.start || "00:00:00",
      text: item?.text || "",
    }));
  }, [data]);

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin" />
      </div>
    );

  if (error || !data)
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>No data available</AlertDescription>
      </Alert>
    );

  const analysisTabLabel = DOMAIN_TAB_LABEL[data.domain ?? "GENERAL"];

  return (
    <Tabs defaultValue="info" className="w-full">
      <TabsList className={`grid ${type === "UPLOAD" && data.domain ? "grid-cols-3" : "grid-cols-2"} w-full max-w-lg`}>
        <TabsTrigger value="info">
          <Info className="mr-2 h-4 w-4" />
          {type === "MEETING" ? "Meeting" : "Recording"} Info
        </TabsTrigger>

        {type === "UPLOAD" && (
          <TabsTrigger value="transcript">
            <Captions className="mr-2 h-4 w-4" />
            Transcript
          </TabsTrigger>
        )}

        {data.domain && (
          <TabsTrigger value="analysis">
            <LineChart className="mr-2 h-4 w-4" />
            {analysisTabLabel}
          </TabsTrigger>
        )}
      </TabsList>

      <TabsContent value="info" className="mt-6">
        <MeetingAnalysisHeader meetingInfo={data.infoDto} type={type} />
      </TabsContent>

      {type === "UPLOAD" && (
        <TabsContent value="transcript" className="mt-6">
          <TranscriptPlayer
            id={data.infoDto.id}
            mediaUrl={data.infoDto.mediaUrl}
            fileType={data.infoDto.fileType}
            transcript={transcriptLines}
          />
        </TabsContent>
      )}

      {data.domain && (
      <TabsContent value="analysis" className="mt-6">
        <AnalysisViewer
          data={data}
          domain={data.domain}
        />
      </TabsContent>
      )}
    </Tabs>
  );
}
