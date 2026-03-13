"use client";

import { UserProfileForm } from "@/components/account/user-profile";
import { useUser } from "@/components/context/user-context";

export default function Page() {
  const { user } = useUser();
  if (!user) return null;
  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <UserProfileForm profile={user} />
    </div>
  );
}
