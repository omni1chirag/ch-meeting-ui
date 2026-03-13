"use client";

import { useParams } from "next/navigation";

import { Button } from "@/components/ui/button";

import { ArrowLeft } from "lucide-react";
import CommonAnalysisViewer from "@/app/(home)/analysis/CommonAnalysisViewer";

export default function RecordingAnalysisPage() {
  const params = useParams();
  const recordingId = params.recordingId as string;

  return (
    <div className="min-h-screen max-h-screen overflow-hidden bg-background text-foreground">
      {/* Header */}
      <div className="border-b p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-2xl font-bold">Recording Analytics</h1>
            </div>

          </div>
          <Button className="ml-auto" variant="outline" size="sm" onClick={() => history.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 h-[calc(100vh-70px)] overflow-y-auto scroll-area">
        <CommonAnalysisViewer id={recordingId} type="UPLOAD" />
      </div>
  </div>
  );
}
