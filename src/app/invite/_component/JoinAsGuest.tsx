"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { GuestFormState } from "../_type/invite.types";

export function JoinAsGuest({
  firstName,
  lastName,
  setFirstName,
  setLastName,
  onJoin,
}: GuestFormState & {
  onJoin: () => Promise<void>;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex gap-3">
          <Input
            placeholder="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <Input
            placeholder="Last Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>

        <Button
          className="w-full h-10"
          onClick={onJoin}
          disabled={!firstName || !lastName}
        >
          Join as guest
        </Button>
        <Separator />
      </div>
    </div>
  );
}