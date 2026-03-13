"use client";

import { useLivekitContext } from "@/components/context/livekit-context";
import { useSocket } from "@/components/context/socket-context";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SOCKET } from "@/lib/socket";
import { cn } from "@/lib/utils";
import { getParticipantsInfoForMeetingLobby } from "@/services/meeting.service";
import {
  LobbyStatus,
  ParticipantLobbyInfo,
  ParticipantStatus,
} from "@/types/meeting";
import { RemoteParticipant, RoomEvent } from "livekit-client";
import { Check, Users, X } from "lucide-react";
import { useEffect, useState } from "react";

export default function HostWaitingPanel() {
  const { subscribe, send } = useSocket();
  const { participantName, roomCode, meetingId, room } = useLivekitContext();

  const [participants, setParticipants] = useState<ParticipantLobbyInfo[]>([]);
  useEffect(() => {
    (async () => {
      const list = await getParticipantsInfoForMeetingLobby(meetingId);
      setParticipants(list);
    })();
  }, [meetingId]);

  useEffect(() => {
    if (!room) return;

    const handleParticipantConnected = (participant: RemoteParticipant) => {
      const identity = participant.identity;
      if (!identity) return;

      setParticipants((prev) =>
        prev.map((p) =>
          p.participantId === identity ? { ...p, status: "JOINED" } : p,
        ),
      );
    };

    const handleParticipantDisconnected = (participant: RemoteParticipant) => {
      const identity = participant.identity;
      if (!identity) return;

      setParticipants((prev) =>
        prev.map((p) =>
          p.participantId === identity ? { ...p, status: "LEFT" } : p,
        ),
      );
    };

    room.on(RoomEvent.ParticipantConnected, handleParticipantConnected);
    room.on(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);

    return () => {
      room.off(RoomEvent.ParticipantConnected, handleParticipantConnected);
      room.off(
        RoomEvent.ParticipantDisconnected,
        handleParticipantDisconnected,
      );
    };
  }, [room]);

  /* ---------------- socket subscription ---------------- */

  useEffect(() => {
    const audio =
      typeof window !== "undefined"
        ? new Audio("/sounds/notification.mp3")
        : null;
    const unsubscribe = subscribe((event) => {
      if (!event?.type || !event.data || typeof event.data !== "object") return;

      switch (event.type) {
        case "LOBBY_JOIN_REQUEST": {
          const data = event.data as ParticipantLobbyInfo;
          if (!data.participantId) return;

          setParticipants((prev) => {
            if (prev.some((p) => p.participantId === data.participantId && p.lobbyStatus === "WAITING")) {
              return prev;
            }

            return [...prev, { ...data }];
          });
          audio?.play().catch(() => {});
          break;
        }

        case "LOBBY_JOIN_REQUEST_COMPLETE":
          const { participantId, status } = event.data as {
            participantId: string;
            status: LobbyStatus;
          };

          if (!participantId) return;

          setParticipants((prev) =>
            prev.map((p) =>
              p.participantId === participantId
                ? { ...p, lobbyStatus: status }
                : p,
            ),
          );

          break;
      }
    });

    return unsubscribe;
  }, [subscribe]);

  const approve = (participantId: string) => {
    send(SOCKET.SEND.LOBBY.ACTION, {
      action: "APPROVE",
      participantId,
      actionBy: participantName,
      roomCode,
    });
  };

  const reject = (participantId: string) => {
    send(SOCKET.SEND.LOBBY.ACTION, {
      action: "REJECT",
      participantId,
      actionBy: participantName,
      roomCode,
    });
  };

  const inMeeting = participants.filter((p) => p.status === "JOINED");
  const waiting = participants.filter((p) => p.lobbyStatus === "WAITING");
  const history = participants.filter(
    (p) =>
      p.status === "LEFT" || p.status === "DECLINED" || p.status === "REMOVED",
  );

  return (
    <div className="relative">
      <Sheet>
        <SheetTrigger asChild>
          {/* Button */}
          <button
            className={cn(
              "relative p-2 rounded-full transition-all",
              waiting.length > 0
                ? "bg-secondary hover:bg-secondary/80"
                : "bg-secondary/60 hover:bg-secondary/80",
            )}
            title="Waiting participants"
          >
            <Users size={16} />

            {waiting.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 min-w-4 px-1 flex items-center justify-center">
                {waiting.length}
              </span>
            )}
          </button>
        </SheetTrigger>
        <SheetContent side="right" className="w-[320px] sm:w-95 gap-1">
          <SheetHeader className="p-2!">
            <SheetTitle>Participants</SheetTitle>
          </SheetHeader>

          <div className="space-y-4 overflow-auto h-full p-2">
            <SectionCard highlighted>
              <>
                <SectionTitle accent="green">
                  In Meeting ({inMeeting.length})
                </SectionTitle>
                <div className="space-y-1.5">
                  {inMeeting.map((p) => (
                    <ParticipantRow
                      key={p.participantId}
                      participant={p}
                      rightSlot={<StatusBadge status={p.status} />}
                    />
                  ))}
                </div>
              </>
            </SectionCard>
            <SectionCard>
              <>
                {" "}
                <SectionTitle accent="neutral">
                  History {history.length > 0 && "(" + history.length + ")"}
                </SectionTitle>
                <div className="space-y-1.5">
                  {history.map((p) => (
                    <ParticipantRow
                      key={p.participantId}
                      participant={p}
                      muted
                      rightSlot={<StatusBadge status={p.status} />}
                    />
                  ))}
                </div>
              </>
            </SectionCard>
            {/* Waiting */}
            <SectionCard>
              <>
                <SectionTitle accent="yellow">
                  Waiting {waiting.length > 0 && "(" + waiting.length + ")"}
                </SectionTitle>

                {waiting.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center">
                    No one is waiting
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {waiting.map((p) => (
                      <ParticipantRow
                        key={p.participantId}
                        participant={p}
                        rightSlot={
                          <div className="flex gap-1 ml-2">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => approve(p.participantId)}
                              className="h-7 w-7 text-green-600 hover:bg-green-100"
                            >
                              <Check size={16} />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => reject(p.participantId)}
                              className="h-7 w-7 text-red-600 hover:bg-red-100"
                            >
                              <X size={16} />
                            </Button>
                          </div>
                        }
                      ></ParticipantRow>
                    ))}
                  </div>
                )}
              </>
            </SectionCard>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
function SectionCard({
  children,
  highlighted = false,
}: {
  children: React.ReactNode;
  highlighted?: boolean;
}) {
  return (
    <div
      className={cn(
        "space-y-2 rounded-md px-2 py-2",
        "border border-border/50",
        "bg-background",
        "hover:shadow-[0_2px_4px_rgba(0,0,0,0.08)] transition-shadow",
        "shadow-[0_1px_2px_rgba(0,0,0,0.06)]",
        highlighted && "bg-muted/30",
      )}
    >
      {children}
    </div>
  );
}

function SectionTitle({
  children,
  accent,
}: {
  children: React.ReactNode;
  accent?: "green" | "yellow" | "neutral";
}) {
  const accentClass = {
    green: "border-green-500",
    yellow: "border-yellow-500",
    neutral: "border-gray-500",
  }[accent ?? "neutral"];

  return (
    <h4
      className={cn(
        "text-sm font-semibold text-foreground/80 pl-2 border-l-2 tracking-wide",
        accentClass,
      )}
    >
      {children}
    </h4>
  );
}

function ParticipantRow({
  participant,
  rightSlot,
  muted = false,
}: {
  participant: ParticipantLobbyInfo;
  rightSlot?: React.ReactNode;
  muted?: boolean;
}) {
  return (
    // <div className="flex items-center justify-between rounded-md border px-3 py-2 pb-2">
    <div
      className={cn(
        "flex items-center justify-between px-3 py-2 border-b last:border-b-0",
        muted && "opacity-60",
      )}
    >
      <div className="min-w-0">
        <p className="text-sm font-medium truncate">
          {participant.participantName}
          {participant.host && (
            <span className="ml-1 text-xs text-muted-foreground">(Host)</span>
          )}
        </p>
        {participant.email && (
          <p className="text-[10px] text-muted-foreground truncate">
            {participant.email}
          </p>
        )}
      </div>

      {rightSlot}
    </div>
  );
}

function StatusBadge({ status }: { status: ParticipantStatus }) {
  const styles: Record<ParticipantStatus, string> = {
    INVITED: "bg-yellow-100 text-yellow-800",
    ACCEPTED: "bg-blue-100 text-blue-800",
    JOINED: "bg-green-100 text-green-800",
    DECLINED: "bg-red-100 text-red-800",
    LEFT: "bg-muted text-muted-foreground",
    REMOVED: "bg-muted text-muted-foreground",
  };
  const labelMap: Record<ParticipantStatus, string> = {
    INVITED: "Invited",
    ACCEPTED: "Accepted",
    JOINED: "Joined",
    DECLINED: "Declined",
    LEFT: "Left",
    REMOVED: "Removed",
  };

  return (
    <span
      className={cn(
        "text-xs font-medium px-2 py-0.5 rounded-full",
        styles[status],
      )}
    >
      {labelMap[status]}
    </span>
  );
}
