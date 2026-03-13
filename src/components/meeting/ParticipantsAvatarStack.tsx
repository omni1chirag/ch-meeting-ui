"use client";

import { useMemo } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import { MeetingParticipant } from "@/types/meeting";
import { v4 as uuidv4 } from "uuid";

type Props = {
  readonly participants: MeetingParticipant[];
  readonly maxVisible?: number;
};

export function ParticipantsAvatarStack({
  participants,
  maxVisible = 3,
}: Props) {
  const sortedParticipants = useMemo(
    () =>
      [...participants].sort((a, b) => {
        if (a.isHost && !b.isHost) return -1;
        if (!a.isHost && b.isHost) return 1;
        return 0;
      }),
    [participants]
  );

  const visible = useMemo(
    () => sortedParticipants.slice(0, maxVisible),
    [sortedParticipants, maxVisible]
  );

  const remaining = sortedParticipants.length - visible.length;

  const getInitials = (name: string) =>
    name
      ?.split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const statusMeta = (statusRaw: string) => {
    const status = statusRaw.toUpperCase();
    if (status === "ACCEPTED") return { label: "Accepted", ring: "ring-green-500/80", dot: "bg-green-500" };
    if (status === "DECLINED") return { label: "Declined", ring: "ring-red-500/80", dot: "bg-red-500" };
    if (status === "TENTATIVE") return { label: "Tentative", ring: "ring-amber-500/80", dot: "bg-amber-500" }; // mustard-ish
    if (status === "INVITED") return { label: "Invited", ring: "ring-slate-300/60", dot: "bg-slate-400" };
    if (status === "JOINED") return { label: "Joined", ring: "ring-emerald-500/80", dot: "bg-emerald-500" };
    if (status === "LEFT") return { label: "Left", ring: "ring-slate-400/60", dot: "bg-slate-400" };
    if (status === "REMOVED") return { label: "Removed", ring: "ring-slate-400/60", dot: "bg-slate-400" };
    if (status === "NO_SHOW") return { label: "No Show", ring: "ring-red-500/80", dot: "bg-red-500" };
    return { label: statusRaw || "—", ring: "ring-background", dot: "bg-slate-400" };
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex items-center">
        {visible.map((p, index) => (
          <Tooltip key={uuidv4()}>
            <TooltipTrigger asChild>
              <div
                className={cn(
                  "relative h-9 w-9 rounded-full flex items-center justify-center",
                  "bg-linear-to-br from-muted to-muted/60",
                  "text-xs font-semibold text-foreground",
                  "ring-2 ring-background", statusMeta(p.status).dot,
                  "transition-transform hover:scale-105",
                  "-ml-2 first:ml-0 cursor-pointer"
                )}
                style={{ zIndex: visible.length - index }}
              >
                {getInitials(p.name)}

                {/* 👑 Host badge */}
                {p.isHost && (
                  <span className="absolute -top-1 -right-1 bg-background rounded-full p-0.5 shadow">
                    <Crown className="h-3 w-3 text-amber-500" />
                  </span>
                )}
              </div>
            </TooltipTrigger>

            <TooltipContent side="top" className="p-3">
              <div className="flex flex-col gap-0.5">
                <span className="font-medium text-sm">{p.name}</span>
                {p.email && (
                  <span className="text-xs text-muted-foreground">
                    {p.email}
                  </span>
                )}

                {!p.isHost && (
                  <>
                    <span className="mt-1 inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <span className={cn("h-2 w-2 rounded-full", statusMeta(p.status).dot)} />
                      <span>Status: {statusMeta(p.status).label}</span>
                    </span>
                    {p.declineReason && (
                      <span className="text-xs text-muted-foreground wrap-break-word whitespace-pre-wrap">
                        Decline reason: {p.declineReason}
                      </span>
                    )}
                  </>
                )}


                {p.isHost && (
                  <span className="mt-1 inline-flex items-center gap-1 text-xs text-amber-600">
                    <Crown className="h-3 w-3" /> Host
                  </span>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
        ))}

        {/* +N overflow */}
        {remaining > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                className={cn(
                  "h-9 w-9 rounded-full flex items-center justify-center",
                  "bg-muted/40 text-xs font-medium text-muted-foreground",
                  "ring-2 ring-background",
                  "-ml-2 cursor-pointer hover:bg-muted/60 transition"
                )}
              >
                +{remaining}
              </div>
            </TooltipTrigger>

            <TooltipContent className="p-3 max-w-xs scroll-area max-h-60 overflow-y-auto">
              <div className="space-y-2">
                {sortedParticipants.map((p) => (
                  <div
                    key={p.participantId}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{p.name}</span>
                      {p.email && (
                        <span className="text-xs text-muted-foreground">
                          {p.email}
                        </span>
                      )}
                      <span className="mt-0.5 inline-flex items-center gap-2 text-xs text-muted-foreground">
                        <span className={cn("h-2 w-2 rounded-full", statusMeta(p.status).dot)} />
                        <span>Status: {statusMeta(p.status).label}</span>
                        {p.declineReason && (
                          <span className="text-xs text-muted-foreground">
                            Decline reason: {p.declineReason}
                          </span>
                        )}
                      </span>

                    </div>

                    {p.isHost && (
                      <Crown className="h-4 w-4 text-amber-500 shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </TooltipProvider>
  );
}
