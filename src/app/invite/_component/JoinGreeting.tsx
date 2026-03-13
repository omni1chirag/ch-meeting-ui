import { Button } from "@/components/ui/button";
import { MeetingRoomResponse } from "@/types/meeting";
import { SessionUser } from "@/types/user";

export function JoinGreeting({
  user,
  meeting,
  showSessionMismatch,
  onSwitch,
}: {
  user: SessionUser | null;
  meeting?: MeetingRoomResponse | null;
  showSessionMismatch?: boolean;
  onSwitch: () => void;
}) {
  const participant = meeting?.participantDetails;
  const subject = meeting?.subject;
  if (showSessionMismatch) {
    return (
      <div className="space-y-2 w-full text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{subject}</h1>
        <div className="h-px bg-border w-12 mx-auto" />
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 space-y-3">
          <p className="text-sm font-semibold text-destructive">
            Wrong account
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            This meeting was shared with a different account. Please switch to
            the invited account to continue.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-2 w-full h-10"
            onClick={onSwitch}
          >
            Switch account
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full text-center px-2 space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight">{subject}</h1>
      <div className="h-px bg-border w-12 mx-auto" />

      {participant?.userId ? (
        user && user.userId === participant.userId ? (
          <>
            <p className="text-sm font-medium">
              Welcome back, {participant.userFullName}
            </p>
            <p className="text-xs text-muted-foreground">
              You’re signed in with the correct account to join this meeting.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-medium">
              Welcome, {participant.userFullName}
            </p>
            <p className="text-xs text-muted-foreground">
              Please sign in using this account to join the meeting.
            </p>
          </>
        )
      ) : user ? (
        <>
          <p className="text-sm font-medium">Welcome back, {user.firstName}</p>
          <p className="text-xs text-muted-foreground">
            You’ll join the meeting using your signed-in account.
          </p>
        </>
      ) : (
        <>
          <p className="text-sm font-medium">Welcome!</p>
          <p className="text-xs text-muted-foreground">
            You’re joining this meeting as a guest. Please enter your name
            below.
          </p>
        </>
      )}
    </div>
  );
}
