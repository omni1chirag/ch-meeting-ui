"use client";

import { useMediaPreview } from "@/app/invite/_hook/useMediaPreview";
import { JoinMediaPreferences } from "@/app/invite/_type/invite.types";
import { useSocket } from "@/components/context/socket-context";
import { useUser } from "@/components/context/user-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SOCKET } from "@/lib/socket";
import { getMeetingForLobbyPage } from "@/services/meeting.service";
import { usePreJoinStore } from "@/store/prejoin.store";
import { LobbyRoomResponse } from "@/types/meeting";
import { AnimatePresence, motion } from "framer-motion";
import { Mic, MicOff, Video, VideoOff } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type JoinStatus = "IDLE" | "WAITING" | "APPROVED" | "REJECTED" | "JOINING";

export default function Page() {
  const { send, subscribe } = useSocket();
  const {
    displayName: storedName,
    micEnabled,
    camEnabled,
    set,
  } = usePreJoinStore();

  const { token: lobbyToken } = useParams<{ token: string }>();
  const { user } = useUser();
  const [roomName, setRoomName] = useState<string>();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [participantId, setParticipantId] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState(storedName);
  const [joinStatus, setJoinStatus] = useState<JoinStatus>("IDLE");
  const [token, setToken] = useState<string>();
  const [role, setRole] = useState<"host" | "participant">("participant");

  const [preferences, setMediaPrefs] = useState<JoinMediaPreferences>({
    micEnabled,
    camEnabled,
  });
  const [meeting, setMeeting] = useState<LobbyRoomResponse>();
  const { videoRef, toggleCam, toggleMic } = useMediaPreview({
    preferences,
    onChange: setMediaPrefs,
  });

  const lobbyCopy: Record<
    "host" | "participant",
    Record<JoinStatus, { title: string; message: string }>
  > = {
    participant: {
      IDLE: {
        title: "You’re ready to join",
        message: "Check your camera and mic before you enter.",
      },
      WAITING: {
        title: "Waiting to be let in",
        message: "The host has been notified and will admit you shortly.",
      },
      APPROVED: {
        title: "You’re approved to join",
        message: "Click “Ready to join” when you’re ready.",
      },
      JOINING: {
        title: "Joining the meeting",
        message: "Please wait while we connect you…",
      },
      REJECTED: {
        title: "You weren’t let in",
        message: "The host didn’t admit you to this meeting.",
      },
    },

    host: {
      IDLE: {
        title: "You’re ready to start the meeting",
        message: "Check your camera and mic before going live.",
      },
      WAITING: {
        title: "Preparing the meeting",
        message: "Participants will join once you start the meeting.",
      },
      APPROVED: {
        title: "Starting the meeting",
        message: "You’re about to enter as the host.",
      },
      JOINING: {
        title: "Starting the meeting",
        message: "Please wait while we set things up…",
      },
      REJECTED: {
        title: "Unable to start meeting",
        message: "There was a problem starting this meeting.",
      },
    },
  };

  const joinButtonLabel: Record<JoinStatus, string> = {
    IDLE: "Join meeting",
    WAITING: "Waiting for host…",
    APPROVED: "Ready to join",
    JOINING: "Joining…",
    REJECTED: "Go Back",
  };

  useEffect(() => {
    const unsubscribe = subscribe((event) => {
      const data = event.data;
      if (!event?.type || !data || typeof data !== "object") {
        return;
      }
      if ("roomCode" in data && data.roomCode !== roomName) {
        return;
      }
      if (
        participantId &&
        "participantId" in data &&
        data.participantId !== participantId
      ) {
        return;
      }

      switch (event.type) {
        case "LOBBY_APPROVED": {
          if ("token" in data) {
            setJoinStatus(role == "host" ? "JOINING" : "APPROVED");
            setToken(data.token as string);
          }
          break;
        }
        case "LOBBY_REJECTED": {
          setJoinStatus("REJECTED");
          break;
        }
        case "MEETING_NOT_FOUND": {
          setError("not_found");
          break;
        }

        case "PARTICIPANT_NOT_FOUND": {
          setError("participant_not_found");
          break;
        }
        default:
          break;
      }
    });

    return unsubscribe;
  }, [subscribe, roomName, participantId, role]);

  useEffect(() => {
    (async () => {
      const meeting = await getMeetingForLobbyPage(lobbyToken);
      if (!meeting) {
        setError("not_found");
        return;
      }
      if (typeof meeting === "string") {
        setError(meeting);
        return;
      }
      setMeeting(meeting);
      setRoomName(meeting.roomCode);
      if (meeting.participantDetails?.participantId) {
        setRole(meeting.participantDetails.isHost ? "host" : "participant");
        setParticipantId(meeting.participantDetails?.participantId);
      }

      setDisplayName(
        meeting?.participantDetails?.participantName ??
          `${user.firstName} ${user.lastName}`,
      );
    })();
  }, [lobbyToken, user.firstName, user.lastName]);

  useEffect(() => {
    if (joinStatus === "JOINING" && token) {
      router.replace(`/meetings/${token}`);
    }
  }, [joinStatus, token, roomName, router]);

  const onJoin = () => {
    if (joinStatus === "IDLE") {
      setJoinStatus("WAITING");
      send(SOCKET.SEND.LOBBY.JOIN, {
        roomCode: roomName,
        participantId,
        participantName: displayName,
        participantEmail: user.email,
      });
    } else if (joinStatus === "APPROVED" && token) {
      setJoinStatus("JOINING");
    } else if (joinStatus == "REJECTED") {
      router.back();
    }
  };
  const onToggleMic = () => {
    toggleMic();
    set({ micEnabled: !preferences.micEnabled });
  };

  const onToggleCam = () => {
    toggleCam();
    set({ camEnabled: !preferences.camEnabled });
  };

  if (!meeting && error === "invalid_token") {
    return (
      <div className="bg-gray-100 w-full h-full items-center justify-center flex">
        <div className="text-center">Invalid Token</div>
      </div>
    );
  }

  if (!meeting || error === "not_found") {
    return (
      <div className="bg-gray-100 w-full h-full items-center justify-center flex">
        <div className="text-center">Meeting not found</div>
      </div>
    );
  }
  if (error === "participant_not_found") {
    return (
      <div className="bg-gray-100 w-full h-full items-center justify-center flex">
        <div className="text-center">
          You are no longer allowed to join this meeting.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 dark:bg-gray-900 w-full h-full items-center justify-center flex">
      <div className="flex flex-col items-center space-y-6 w-full max-w-3xl px-4">
        <div className="text-center space-y-2">
          {/* Greeting (primary) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={joinStatus}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="text-center space-y-1"
            >
              <h1 className="text-2xl font-semibold leading-snug">
                {lobbyCopy[role][joinStatus].title}
              </h1>

              <p className="text-sm text-muted-foreground">
                {lobbyCopy[role][joinStatus].message}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Meeting title (secondary) */}
          <p className="text-sm text-muted-foreground truncate max-w-md mx-auto">
            Meeting:
            <span className="font-medium text-foreground ml-2">
              {meeting.subject}
            </span>
          </p>
        </div>

        {/* Lobby card */}
        <Card className="w-full max-w-110 border border-black/5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] rounded-xl">
          <CardContent className="space-y-3">
            <div className="relative w-full max-w-100 aspect-[16/8.5] mx-auto rounded-lg bg-black overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center text-white/60">
                {!preferences.camEnabled ? (
                  <VideoOff className="h-14 w-14 opacity-70" />
                ) : (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="h-full w-full object-cover scale-x-[-1]"
                  />
                )}
              </div>
              {/* Controls */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-3">
                <motion.div whileTap={{ scale: 0.9 }}>
                  <Button
                    size="icon"
                    variant={preferences.micEnabled ? "default" : "destructive"}
                    className="rounded-full"
                    onClick={onToggleMic}
                  >
                    {preferences.micEnabled ? <Mic /> : <MicOff />}
                  </Button>
                </motion.div>
                <motion.div whileTap={{ scale: 0.9 }}>
                  <Button
                    size="icon"
                    variant={preferences.camEnabled ? "default" : "destructive"}
                    className="rounded-full"
                    onClick={onToggleCam}
                  >
                    {preferences.camEnabled ? <Video /> : <VideoOff />}
                  </Button>
                </motion.div>
              </div>
            </div>
            <div className="mt-3 border-t border-black/5" />

            {/* Display name */}
            <div className="space-y-2">
              <Input
                placeholder="Enter your name"
                value={displayName}
                onChange={(e) => {
                  const value = e.target.value;
                  setDisplayName(value);
                  set({ displayName: value });
                }}
              />
            </div>
          </CardContent>
          <CardFooter className="pt-0! mt-0!">
            <motion.div
              className="w-full"
              animate={
                joinStatus === "WAITING"
                  ? { opacity: [1, 0.6, 1] }
                  : { opacity: 1 }
              }
              transition={
                joinStatus === "WAITING"
                  ? { repeat: Infinity, duration: 1.5 }
                  : {}
              }
            >
              <Button
                className="w-full"
                size="lg"
                disabled={joinStatus === "WAITING" || joinStatus === "JOINING"}
                onClick={onJoin}
              >
                {role == "host" && joinStatus != "JOINING"
                  ? "Start meeting"
                  : joinButtonLabel[joinStatus]}
              </Button>
            </motion.div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
