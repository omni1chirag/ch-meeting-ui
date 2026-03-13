"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SessionUser } from "@/types/user";

export function JoinAsUser({
  user,
  onJoin,
  onGuest,
  allowGuestSwitch,
}: {
  user: SessionUser;
  onJoin: () => Promise<void>;
  onGuest: () => void;
  allowGuestSwitch?: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-md bg-muted/40 px-3 py-2">
        <div
          className={
            "w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold shrink-0 bg-primary text-primary-foreground"
          }
        >
          {user.firstName?.[0]?.toUpperCase()}
          {user.lastName?.[0]?.toUpperCase()}
        </div>
        <div className="pl-2">
          <div className="font-medium">
            {user.firstName} {user.lastName}
          </div>
          <div className="text-sm text-muted-foreground">Signed in</div>
        </div>
      </div>

      <Button className="w-full h-10" onClick={onJoin}>
        Join as {user.username}
      </Button>
      {allowGuestSwitch && (
        <>
          <div className="relative flex items-center">
            <Separator className="flex-1" />
            <span className="mx-3 text-xs text-muted-foreground uppercase tracking-wide">
              OR
            </span>
            <Separator className="flex-1" />
          </div>

          <Button variant="outline" className="w-full h-10" onClick={onGuest}>
            Join as guest instead
          </Button>
        </>
      )}
    </div>
  );
}