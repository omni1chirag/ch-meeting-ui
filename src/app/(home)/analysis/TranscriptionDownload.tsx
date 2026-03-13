"use client";

import { useState } from "react";
import { saveAs } from "file-saver";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download } from "lucide-react";

type Props = {
  meetingId: string; // UUID
  disabled?: boolean;
};

type TranscriptFormat = "TXT" | "JSON" | "PDF" | "DOCX";

export function TranscriptDownloadButton({ meetingId, disabled }: Props) {
  const [loading, setLoading] = useState<TranscriptFormat | null>(null);

  const download = async (format: TranscriptFormat) => {
    setLoading(format);
    try {
      const res = await fetch(
        `/api/transcriptions/UPLOAD/${meetingId}/download?format=${format}`,
        {
          method: "GET",
          credentials: "include",
        },
      );

      if (!res.ok) {
        const msg = await safeReadText(res);
        throw new Error(msg || `Download failed (${res.status})`);
      }

      const blob = await res.blob();

      // Try to use server filename from Content-Disposition
      const serverName = getFilenameFromContentDisposition(
        res.headers.get("content-disposition"),
      );

      const fallbackName = `transcript_${meetingId}.${format.toLowerCase()}`;
      saveAs(blob, serverName || fallbackName);
    } finally {
      setLoading(null);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={disabled || !!loading}>
          <Download className="h-4 w-4 mr-2" />
          {loading ? `Downloading ${loading}...` : "Download"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => download("TXT")}>TXT</DropdownMenuItem>
        <DropdownMenuItem onClick={() => download("PDF")}>PDF</DropdownMenuItem>
        <DropdownMenuItem onClick={() => download("DOCX")}>Word (DOCX)</DropdownMenuItem>
        <DropdownMenuItem onClick={() => download("JSON")}>JSON</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

async function safeReadText(res: Response) {
  try {
    return await res.text();
  } catch {
    return "";
  }
}

function getFilenameFromContentDisposition(cd: string | null) {
  if (!cd) return null;
  // examples:
  // attachment; filename="Meeting_2026-02-25_transcript.pdf"
  const match = /filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i.exec(cd);
  if (!match?.[1]) return null;
  return decodeURIComponent(match[1]);
}