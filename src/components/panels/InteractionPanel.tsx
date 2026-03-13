import Chat from "@/app/(home)/(meeting)/meetings/[token]/_components/Chat";
import ConferenceRoom from "@/app/(home)/(meeting)/meetings/[token]/_components/ConferenceRoom";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "../ui/resizable";

export function CenterStage() {
  
  return (
    <div className="h-full w-full flex flex-col bg-background text-foreground overflow-hidden">
      <ResizablePanelGroup orientation="vertical" className="flex-1 h-full">
        <ResizablePanel defaultSize={70} minSize={35} collapsible={false}>
          <div className="h-full flex-1 p-4 relative min-h-50">
            <div className="w-full h-full min-h-50 rounded-xl border border-border bg-card flex items-center justify-center relative overflow-hidden">
              <ConferenceRoom />
            </div>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        {/* BOTTOM: Chat Area (Fixed height handled by parent resize) */}
        <ResizablePanel defaultSize={30} minSize={20} collapsible={true}>
          <div className="h-full flex flex-col border-t border-border bg-muted/30">
            <div className="flex-1 overflow-hidden">
              <Chat />
            </div>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
