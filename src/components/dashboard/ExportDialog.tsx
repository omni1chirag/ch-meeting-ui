import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon, Download, FileText, FileSpreadsheet, FileJson } from "lucide-react";
import { format } from "date-fns";
import { DashboardAPI, ExportOptions } from "@/services/dashboard.service";
import { toast } from "sonner";

interface ExportDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly userId: string;
}

type DateRangeOption = "7" | "30" | "90" | "custom";

export function ExportDialog({ open, onOpenChange, userId }: ExportDialogProps) {

  const [isExporting, setIsExporting] = useState(false);
  const [dateRangeOption, setDateRangeOption] = useState<DateRangeOption>("30");
  const [customStartDate, setCustomStartDate] = useState<Date>();
  const [customEndDate, setCustomEndDate] = useState<Date>();
  
  const [options, setOptions] = useState<ExportOptions>({
    format: "csv",
    includeMetrics: true,
    includeMeetings: true,
    includeActions: true,
    includeAnalytics: true,
  });

  const formatOptions = [
    { value: "csv", label: "CSV", icon: FileText, description: "Comma-separated values" },
    { value: "json", label: "JSON", icon: FileJson, description: "JavaScript Object Notation" },
    { value: "xlsx", label: "Excel", icon: FileSpreadsheet, description: "Microsoft Excel format" },
  ];

  const getDateRange = () => {
    if (dateRangeOption === "custom") {
      if (!customStartDate || !customEndDate) {
        throw new Error("Please select both start and end dates");
      }
      return {
        startDate: format(customStartDate, "yyyy-MM-dd"),
        endDate: format(customEndDate, "yyyy-MM-dd"),
      };
    }

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - Number.parseInt(dateRangeOption));

    return {
      startDate: format(startDate, "yyyy-MM-dd"),
      endDate: format(endDate, "yyyy-MM-dd"),
    };
  };

  const handleExport = async () => {
    setIsExporting(true);

    try {
      const { startDate, endDate } = getDateRange();
      const blob = await DashboardAPI.exportAnalytics(userId, startDate, endDate, options);

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dashboard_export_${startDate}_to_${endDate}.${options.format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success("Export Successful", {
        description: `Analytics data has been exported as ${options.format.toUpperCase()}.`,
      });

      onOpenChange(false);
    } catch (error) {
      console.error("Export failed", error);
      toast.error("Export Failed", {
        description: error instanceof Error ? error.message : "Failed to export analytics data.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-150">
        <DialogHeader>
          <DialogTitle>Export Analytics</DialogTitle>
          <DialogDescription>
            Customize your export by selecting the format, date range, and data to include.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Format Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground">Export Format</Label>
            <RadioGroup
              value={options.format}
              onValueChange={(value) =>
                setOptions({ ...options, format: value as ExportOptions["format"] })
              }
              className="grid grid-cols-3 gap-3"
            >
              {formatOptions.map((format) => (
                <Label
                  key={format.value}
                  htmlFor={format.value}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 border-2 rounded-lg cursor-pointer transition-colors text-foreground",
                    options.format === format.value
                      ? "border-primary bg-primary/5"
                      : "border-muted hover:border-primary/50"
                  )}
                >
                  <RadioGroupItem value={format.value} id={format.value} className="sr-only" />
                  <format.icon className="w-8 h-8 text-foreground" />
                  <div className="text-center">
                    <div className="font-semibold text-foreground">{format.label}</div>
                    <div className="text-xs text-muted-foreground">{format.description}</div>
                  </div>
                </Label>
              ))}
            </RadioGroup>
          </div>

          {/* Date Range Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground">Date Range</Label>
            <RadioGroup
              value={dateRangeOption}
              onValueChange={(value) => setDateRangeOption(value as DateRangeOption)}
              className="space-y-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="7" id="7days" />
                <Label htmlFor="7days" className="font-normal cursor-pointer text-foreground">
                  Last 7 days
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="30" id="30days" />
                <Label htmlFor="30days" className="font-normal cursor-pointer text-foreground">
                  Last 30 days
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="90" id="90days" />
                <Label htmlFor="90days" className="font-normal cursor-pointer text-foreground">
                  Last 90 days
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="custom" id="custom" />
                <Label htmlFor="custom" className="font-normal cursor-pointer text-foreground">
                  Custom range
                </Label>
              </div>
            </RadioGroup>

            {dateRangeOption === "custom" && (
              <div className="grid grid-cols-2 gap-4 mt-3 ml-6">
                <div className="space-y-2">
                  <Label className="text-xs text-foreground">Start Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !customStartDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {customStartDate ? format(customStartDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={customStartDate}
                        onSelect={setCustomStartDate}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-foreground">End Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !customEndDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {customEndDate ? format(customEndDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={customEndDate}
                        onSelect={setCustomEndDate}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            )}
          </div>

          {/* Data Inclusion Options */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground">Include Data</Label>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="metrics"
                  checked={options.includeMetrics}
                  onCheckedChange={(checked) =>
                    setOptions({ ...options, includeMetrics: checked as boolean })
                  }
                />
                <Label htmlFor="metrics" className="font-normal cursor-pointer text-foreground">
                  Metrics & Statistics
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="meetings"
                  checked={options.includeMeetings}
                  onCheckedChange={(checked) =>
                    setOptions({ ...options, includeMeetings: checked as boolean })
                  }
                />
                <Label htmlFor="meetings" className="font-normal cursor-pointer text-foreground">
                  Meeting Details
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="analytics"
                  checked={options.includeAnalytics}
                  onCheckedChange={(checked) =>
                    setOptions({ ...options, includeAnalytics: checked as boolean })
                  }
                />
                <Label htmlFor="analytics" className="font-normal cursor-pointer text-foreground">
                  Analytics & Scores
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="actions"
                  checked={options.includeActions}
                  onCheckedChange={(checked) =>
                    setOptions({ ...options, includeActions: checked as boolean })
                  }
                />
                <Label htmlFor="actions" className="font-normal cursor-pointer text-foreground">
                  Action Items
                </Label>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isExporting}>
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={isExporting}>
            <Download className="w-4 h-4 mr-2" />
            {isExporting ? "Exporting..." : "Export"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}