"use client";

import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import CommonAnalysisViewer from "@/app/(home)/analysis/CommonAnalysisViewer";
import { Button } from "@/components/ui/button";

export default function MeetingAnalysisPage() {
  
  const params = useParams();
  const meetingId = params.meetingId as string;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-2xl font-bold">Meeting Analytics</h1>
            </div>

          </div>
          <Button className="ml-auto" variant="outline" size="sm" onClick={() => history.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="p-6">
        <CommonAnalysisViewer id={meetingId} type="MEETING" />
      </div>
  </div>
  );
}
