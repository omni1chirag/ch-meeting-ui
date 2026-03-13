"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { JoinPanelProps } from "../_type/invite.types";
import { JoinAsGuest } from "./JoinAsGuest";
import { JoinAsUser } from "./JoinAsUser";

export function JoinPanel({
  user,
  setUser,
  guestState,
  handlers,
}: JoinPanelProps) {
  return (
    <Card className="lg:col-span-5 shadow-md">
      <CardHeader>
        <CardTitle>Join meeting</CardTitle>
        <CardDescription>Choose how you want to join</CardDescription>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          {user ? (
            <JoinAsUser
              user={user}
              onJoin={handlers.joinUser}
              onGuest={() => setUser(null)}
            />
          ) : (
            <JoinAsGuest {...guestState} onJoin={handlers.joinGuest} />
          )}

          <Button variant="outline" className="w-full" onClick={handlers.login}>
            Sign in with another account
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={handlers.signUp}
          >
            Sign up with another account
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
