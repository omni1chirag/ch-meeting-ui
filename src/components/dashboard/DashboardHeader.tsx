"use client"

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { CommonSelect } from "../fields/common-select";
import { ExportDialog } from "./ExportDialog";

interface DashboardHeaderProps {
  readonly isAdmin: boolean;
  readonly userId: string;
  readonly dateRange: string;
  readonly onDateRangeChange: (value: string) => void;
}

export function DashboardHeader({
  isAdmin,
  userId,
  dateRange,
  onDateRangeChange,
}: DashboardHeaderProps) {
  const [showExportDialog, setShowExportDialog] = useState(false);

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
        {/* Title */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            {isAdmin
              ? "Admin Analytics Dashboard"
              : "Analytics Dashboard"}
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Comprehensive insights into your meeting activities
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <CommonSelect
            value={dateRange}
            onChange={onDateRangeChange}
            options={[
              { label: "Last 7 days", value: "7" },
              { label: "Last 30 days", value: "30" },
              { label: "Last 90 days", value: "90" },
            ]}
            className="w-full sm:w-40"
          />

          <Button
            onClick={() => setShowExportDialog(true)}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <>
              <span className="hidden sm:inline">
                Export Analytics
              </span>
              <span className="sm:hidden">Export</span>
            </>
          </Button>
        </div>
      </div>

      <ExportDialog
        open={showExportDialog}
        onOpenChange={setShowExportDialog}
        userId={userId}
      />
    </>
  );
}