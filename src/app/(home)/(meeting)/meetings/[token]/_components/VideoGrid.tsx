"use client";

import { useLivekitContext } from "@/components/context/livekit-context";
import { ActionPanel } from "@/components/panels/ActionPanel";
import { CenterStage } from "@/components/panels/InteractionPanel";
import { ReferencePanel } from "@/components/panels/ReferencePanel";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

export default function VideoGrid() {
    const { actionPanel, referencePanel, transcriptionPanel } = useLivekitContext();

  return (
    // Main Container: 100% Height of the screen, using theme background
    <div className="h-full w-full bg-background text-foreground flex flex-col">
      <ResizablePanelGroup orientation="horizontal">
        {(referencePanel || transcriptionPanel) && (
          <>
            <ResizablePanel
              defaultSize={15}
              //   minSize={15}
              //   maxSize={30}
              collapsible={true} // User can fully close it
              className="min-w-12.5"
            >
              <ReferencePanel />
            </ResizablePanel>
            <ResizableHandle withHandle />
          </>
        )}

        <ResizablePanel defaultSize={50}>
          <ResizablePanelGroup orientation="vertical">
            {/* Top: Video */}
            <ResizablePanel defaultSize={100} minSize={30}>
              <CenterStage />
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
        {actionPanel && (
          <>
            <ResizableHandle withHandle />

            <ResizablePanel
              defaultSize={15}
              //   minSize={15}
              //   maxSize={30}
              collapsible={true}
            >
              <ActionPanel />
            </ResizablePanel>
          </>
        )}
      </ResizablePanelGroup>
    </div>
  );
}
