import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HistoryPanel } from "./referencepanle/HistoryPanel";
import { ReferenceContextPanel } from "./referencepanle/ReferenceContex";
import { useLivekitContext } from "../context/livekit-context";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";
type ReferenceTab = "transcription" | "context";

export function ReferencePanel() {
  const { referencePanel, transcriptionPanel } = useLivekitContext();

  const availableTabs = useMemo<ReferenceTab[]>(() => {
    const tabs: ReferenceTab[] = [];
    if (transcriptionPanel) tabs.push("transcription");
    if (referencePanel) tabs.push("context");
    return tabs;
  }, [referencePanel, transcriptionPanel]);

  const tabCount = availableTabs.length;
  const grid = tabCount === 2 ? "grid-cols-2" : "grid-cols-1";

  const [activeTab, setActiveTab] = useState<ReferenceTab | undefined>(
    availableTabs[0],
  );

  useEffect(() => {
    (() => {
      if (!availableTabs.length) {
        setActiveTab(undefined);
        return;
      }
      setActiveTab((prev) =>
        prev && availableTabs.includes(prev) ? prev : availableTabs[0],
      );
    })();
  }, [availableTabs]);
  const headerLabel =
    referencePanel && transcriptionPanel ? "Reference" : transcriptionPanel ? "Transcription" : "Context";
  return (
    <div className="h-full flex flex-col bg-muted/50 border-r border-border min-w-56!">
      {/* Header */}
      <div className="p-3 border-b border-border">
        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
          {headerLabel}
        </h3>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as ReferenceTab)}
        className="flex-1 h-full flex flex-col overflow-hidden"
      >
        {tabCount > 1 && (
          <div className="px-3 py-2">
            <TabsList className={cn("w-full grid bg-muted", grid)}>
              {referencePanel && (
                <TabsTrigger value="context">Context</TabsTrigger>
              )}
              {transcriptionPanel && (
                <TabsTrigger value="transcription">Transcription</TabsTrigger>
              )}
            </TabsList>
          </div>
        )}
        {transcriptionPanel && (
          <TabsContent
            value="transcription"
            className="flex-1 h-full min-h-0 overflow-hidden"
          >
            <ScrollArea className="h-full px-3 pb-4" viewPortClassName="h-full">
              <HistoryPanel />
            </ScrollArea>
          </TabsContent>
        )}
        {referencePanel && (
          <TabsContent
            value="context"
            className="flex-1 h-full min-h-0 overflow-hidden"
          >
            <ScrollArea className="h-full px-3 pb-4" viewPortClassName="h-full">
              <ReferenceContextPanel />
            </ScrollArea>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
