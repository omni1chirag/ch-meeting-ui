"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MicOff } from "lucide-react";
import { TranscriptDownloadButton } from "./TranscriptionDownload";

type TranscriptLine = {
  id: string;
  speaker: string;
  time: string;
  text: string;
};

type Props = {
  id: string;
  mediaUrl: string;
  fileType: string;
  transcript: TranscriptLine[];
};

export default function TranscriptPlayer({
  id,
  mediaUrl,
  fileType,
  transcript,
}: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const getMediaEl = () => videoRef.current ?? audioRef.current;

  const timeToSeconds = (time: string) => {
    const parts = time.split(":").map(Number);
    const [hh, mm, ss] = parts.length === 3 ? parts : [0, ...parts];
    return hh * 3600 + mm * 60 + ss;
  };

  const transcriptWithRange = useMemo(() => {
    const filtered = search.trim()
      ? transcript.filter((t) =>
          t.text.toLowerCase().includes(search.toLowerCase()),
        )
      : transcript;

    const mapped = filtered.map((t, i) => ({
      ...t,
      startSec: timeToSeconds(t.time),
      endSec: 0,
    }));

    for (let i = 0; i < mapped.length; i++) {
      const next = mapped[i + 1];
      mapped[i].endSec = next ? next.startSec - 0.01 : Number.POSITIVE_INFINITY;
    }

    return mapped;
  }, [transcript, search]);

  // Auto highlight while playing
  // useEffect(() => {
  //   const el = getMediaEl();
  //   if (!el) return;

  //   const handler = () => {
  //     const t = el.currentTime;
  //     const current = transcriptWithRange.find(
  //       (l) => t >= l.startSec && t < l.endSec
  //     );
  //     if (current && current.id !== selectedLineId) {
  //       setSelectedLineId(current.id);
  //     }
  //   };

  //   el.addEventListener("timeupdate", handler);
  //   return () => el.removeEventListener("timeupdate", handler);
  // }, [transcriptWithRange, selectedLineId]);

  // Auto scroll
  useEffect(() => {
    if (!selectedLineId) return;
    const el = document.querySelector(`[data-line-id="${selectedLineId}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [selectedLineId]);

  const seekToTime = (time: string) => {
    const el = getMediaEl();
    if (!el) return;
    el.currentTime = timeToSeconds(time);
    el.play();
  };

  const copyTranscript = async () => {
    const fullText = transcript
      .map((x) => `[${x.time}] ${x.speaker}: ${x.text}`)
      .join("\n");

    await navigator.clipboard.writeText(fullText);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* PLAYER */}
      {fileType === "MP4" ? (
        <div className="w-full sm:h-[55dvh] lg:h-[65dvh] rounded-xl overflow-hidden bg-black">
          <video
            ref={videoRef}
            controls
            className="w-full h-full object-contain"
          >
            <source src={mediaUrl} />
          </video>
        </div>
      ) : (
        <div className="flex items-center justify-center h-full p-6">
          <audio ref={audioRef} controls className="w-full max-w-xl">
            <source src={mediaUrl} />
          </audio>
        </div>
      )}

      {/* SEARCH + COPY */}
      <div className="flex items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search inside transcript..."
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
        />
        <Button variant="outline" size="sm" onClick={copyTranscript}>
          Copy
        </Button>

        <TranscriptDownloadButton meetingId={id} disabled={false} />
      </div>

      {/* TRANSCRIPT */}
      <div className="rounded-xl border bg-muted/30 h-[60vh] overflow-y-auto p-4 space-y-3">
        {transcriptWithRange.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center h-full">
            <MicOff className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              No transcript lines available
            </p>
          </div>
        ) : (
          transcriptWithRange.map((line) => {
            const active = selectedLineId === line.id;

            return (
              <div
                key={line.id}
                data-line-id={line.id}
                onClick={() => {
                  setSelectedLineId(line.id);
                  seekToTime(line.time);
                }}
                className={`rounded-xl p-3 cursor-pointer transition ${
                  active
                    ? "border border-primary bg-background shadow-sm"
                    : "border border-transparent hover:bg-background"
                }`}
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge>{line.speaker}</Badge>
                  <span className="font-mono">{line.time}</span>
                </div>
                <div className="mt-2 text-sm">{line.text}</div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
