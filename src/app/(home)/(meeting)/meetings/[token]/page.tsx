"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LiveKitRoom } from "@livekit/components-react";
import "@livekit/components-styles";
import { AlertCircle } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import VideoGrid from "./_components/VideoGrid";
import { LivekitProvider } from "@/components/context/livekit-context";
import { VideoPresets } from "livekit-client";

export default function MeetingPage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;

  const LIVE_KIT_BASE_URL =
    process.env.NEXT_PUBLIC_LIVEKIT_WS_URL || "wss://livekit.omnimd.com";

  if (!token) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
        <Card className="max-w-md p-6 border-destructive/50">
          <div className="flex flex-col items-center gap-4 text-center">
            <AlertCircle className="h-12 w-12 text-destructive" />
            <h2 className="text-xl font-bold">Invalid Meeting Link</h2>
            <p className="text-muted-foreground">
              We couldn&apos;t find a valid room token in the URL.
            </p>
            <Button onClick={() => router.push("/dashboard")}>
              Go Back Home
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <Card className="h-screen rounded-none border-0 p-0 overflow-hidden dark:bg-zinc-950">
      <LiveKitRoom
        token={token}
        audio={{
          autoGainControl: true,
          echoCancellation: true,
          noiseSuppression: true,
        }}
        video={false}
        serverUrl={LIVE_KIT_BASE_URL}
        data-lk-theme="default"
        connect={true}
        style={{ height: "100vh" }}
        onDisconnected={(reason) => {
          console.error("Disconnected Reason:", reason);
          // if (reason) {
          //   alert(`Disconnected: ${reason}`); // Temporary alert to see the cause
          // }
          // router.push("/dashboard");
        }}
        onError={(err) => {
          console.error("LiveKit Error:", err);
        }}
        options={{
          dynacast: true,
          adaptiveStream: true,
          publishDefaults: {
            dtx: true,
            videoSimulcastLayers: [
              VideoPresets.h180,
              VideoPresets.h360,
              VideoPresets.h720,
            ],
            screenShareSimulcastLayers: [
              VideoPresets.h180,
              VideoPresets.h360,
              VideoPresets.h720,
            ],
          },
        }}
      >
        <LivekitProvider>
          <VideoGrid />
        </LivekitProvider>
      </LiveKitRoom>
    </Card>
  );
}
