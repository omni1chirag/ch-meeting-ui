"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MeetingValidityStatus } from "@/types/meeting";
import { GalleryVerticalEnd } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { guestRegister } from "../actions/auth-actions";
import { clearJoinIntent, saveJoinIntent } from "../actions/meeting-actions";
import { MeetingCancelled } from "./_component/MeetingCancelled";
import { MeetingEnded } from "./_component/MeetingEnded";
import { MeetingNotFound } from "./_component/MeetingNotFound";
import { MeetingNotStarted } from "./_component/MeetingNotStarted";

import { generateLobbyToken } from "@/services/meeting.service";
import { motion } from "framer-motion";
import { JoinAsGuest } from "./_component/JoinAsGuest";
import { JoinAsUser } from "./_component/JoinAsUser";
import { JoinGreeting } from "./_component/JoinGreeting";
import { useInviteData } from "./_hook/useInviteData";

export default function InvitePage() {
  const router = useRouter();
  const {
    roomCode,
    meetingStatus,
    participantId,
    user,
    setUser,
    loading,
    token,
    meeting,
    inviteMode,
    error,
    ui,
    showSessionMismatch,
    intent,
    shouldAutoJoin,
  } = useInviteData();

  const [guestFirstName, setGuestFirstName] = useState("");
  const [guestLastName, setGuestLastName] = useState("");

  const handleRouting = useCallback(
    (roomCode: string | null, participantId: string | null) => {
      generateLobbyToken(roomCode, participantId).then((lobbyToken) => {
        if (lobbyToken) {
          router.push(`/lobby/${lobbyToken}`);
        }
      });
    },
    [router],
  );

  useEffect(() => {
    if (!intent || !intent.autoJoin || meetingStatus.type !== "active") return;

    if (ui.autoJoinAllowed) {
      handleRouting(roomCode, participantId);
      clearJoinIntent();
    }
  }, [
    ui.autoJoinAllowed,
    intent,
    meetingStatus.type,
    handleRouting,
    roomCode,
    participantId,
  ]);

  const handlers = {
    joinUser: async () => {
      handleRouting(roomCode, participantId);
    },
    joinGuest: async () => {
      await guestRegister(guestFirstName, guestLastName).then(
        async (success: boolean) => {
          if (success) {
            handleRouting(roomCode, participantId);
          }
        },
      );
    },
    login: () => {
      if (!roomCode && !token) return;
      saveJoinIntent({
        roomCode,
        token,
        participantId: participantId ?? undefined,
        autoJoin: true,
        source: "INVITE_LOGIN",
      });
      const redirectPath = token
        ? `/invite?token=${token}`
        : `/invite?roomCode=${roomCode}`;

      const redirect = encodeURIComponent(redirectPath);

      router.push(`/login?redirect=${redirect}`);
    },
    signUp: () => {
      if (!roomCode) return;

      saveJoinIntent({
        roomCode,
        participantId: participantId ?? undefined,
        autoJoin: true,
        source: "INVITE_SIGN_UP",
      });

      const redirectPath = `/invite?roomCode=${roomCode}`;

      const redirect = encodeURIComponent(redirectPath);

      router.push(`/signup?redirect=${redirect}`);
    },
  };
  if (loading) {
    return renderInviteFallback({ loading, error, meetingStatus });
  }

  if (!meetingStatus || meetingStatus.type !== "active") {
    return renderInviteFallback({ loading, error, meetingStatus });
  }

  return (
    <div className="bg-muted min-h-svh flex flex-col items-center pt-16 px-4">
      <div className="flex w-full  flex-col gap-6">
        <a className="flex items-center gap-2 self-center text-sm text-muted-foreground">
          <div className="bg-primary  text-primary-foreground flex size-8 items-center justify-center rounded-md">
            <GalleryVerticalEnd className="size-6" />
          </div>
          Communication Hub
        </a>
        {/* <div className="w-full max-w-md mx-auto space-y-6"> */}
        <div className="w-full max-w-md mx-auto flex flex-col items-stretch gap-4">
          <JoinGreeting
            user={user}
            meeting={meeting}
            onSwitch={handlers.login}
            showSessionMismatch={showSessionMismatch}
          />
          {!showSessionMismatch && (
            <div className="mt-4 w-full max-w-md">
              <Card className="border bg-background/95 shadow-sm px-1! py-3!">
                <CardContent className="p-1! space-y-4">
                  {shouldAutoJoin && (
                    <AutoJoinSplash
                      roomCode={roomCode}
                      participantId={participantId}
                      handleRouting={handleRouting}
                    />
                  )}
                  {!shouldAutoJoin && (
                    <div className=" w-full space-y-4">
                      {ui.canJoinAsUser && user && (
                        <JoinAsUser
                          user={user}
                          onJoin={handlers.joinUser}
                          onGuest={() => setUser(null)}
                          allowGuestSwitch={ui.canJoinAsGuest}
                        />
                      )}
                      {ui.canJoinAsGuest && !user && (
                        <JoinAsGuest
                          firstName={guestFirstName}
                          lastName={guestLastName}
                          setFirstName={setGuestFirstName}
                          setLastName={setGuestLastName}
                          onJoin={handlers.joinGuest}
                        />
                      )}
                      {ui.showLogin && (
                        <Button
                          variant="outline"
                          className="w-full h-10"
                          onClick={handlers.login}
                        >
                          {inviteMode === "STRICT"
                            ? "Sign in with the invited account"
                            : user?.userId
                              ? "Sign in with another account"
                              : "Sign in"}
                        </Button>
                      )}

                      {ui.showSignup && (
                        <Button
                          variant="outline"
                          className="w-full h-10"
                          onClick={handlers.signUp}
                        >
                          {user?.userId
                            ? "Sign up with another account"
                            : "Sign up"}
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function renderInviteFallback({
  loading,
  error,
  meetingStatus,
}: {
  loading: boolean;
  error: string | null;
  meetingStatus: MeetingValidityStatus | null;
}) {
  if (loading || meetingStatus?.type === "loading") {
    return (
      <div className="text-center mt-auto mb-auto space-y-2">
        <h2 className="text-xl font-semibold">Loading meeting…</h2>
      </div>
    );
  }

  if (error || !meetingStatus || meetingStatus.type === "error") {
    return (
      <div className="text-center mt-auto mb-auto space-y-2">
        <h2 className="text-xl font-semibold">Something went wrong</h2>
        <p className="text-muted-foreground">
          {meetingStatus?.type === "error" ? meetingStatus.message : error}
        </p>
      </div>
    );
  }
  if (meetingStatus.type === "not_found") {
    return <MeetingNotFound />;
  }

  if (meetingStatus.type === "ended") {
    return <MeetingEnded endedAt={meetingStatus.endedAt} />;
  }

  if (meetingStatus.type === "not_started") {
    return <MeetingNotStarted startsAt={meetingStatus.startsAt} />;
  }
  if (meetingStatus.type === "cancelled") {
    return <MeetingCancelled reason={meetingStatus.reason} />;
  }
}

function AutoJoinSplash({
  roomCode,
  handleRouting,
  participantId,
}: {
  roomCode?: string | null;
  handleRouting: (
    roomCode: string | null,
    participantId: string | null,
  ) => void;
  participantId: string | null;
}) {
  useEffect(() => {
    if (roomCode) {
      const t = setTimeout(() => {
        handleRouting(roomCode, participantId);

        clearJoinIntent();
      }, 1800);

      return () => clearTimeout(t);
    }
  }, [handleRouting, participantId, roomCode]);
  return (
    <div className="w-full px-5 py-5 flex flex-col items-center text-center  gap-3">
      <p className="text-sm font-medium">Joining automatically</p>

      <p className="text-xs text-muted-foreground">
        We found a valid session for this invite
      </p>

      <div className="flex justify-center gap-2 pt-1">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-2 w-2 rounded-full bg-primary"
            style={{ display: "block" }}
            animate={{
              y: [0, -4, 0],
              opacity: [0.4, 1, 0.4],
            }}
            transition={{
              repeat: Infinity,
              repeatType: "loop",
              duration: 0.8,
              ease: "easeInOut",
              delay: i * 0.15,
            }}
          />
        ))}
      </div>
    </div>
  );
}
