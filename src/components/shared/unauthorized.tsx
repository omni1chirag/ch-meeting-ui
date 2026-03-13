"use client";

import { ErrorPage } from "@/components/shared/error-page";
import { LockKeyhole } from "lucide-react";

interface UnauthorizedProps {
  message?: string;
  homePath?: string;
}

export function Unauthorized({
  message = "You need to be signed in to access this resource. Please log in and try again.",
  homePath = "/",
}: UnauthorizedProps) {
  return (
    <ErrorPage
      code={401}
      title="Authentication required"
      description={message}
      icon={<LockKeyhole className="text-amber-600 dark:text-amber-400" />}
      iconContainerClassName="bg-amber-500/10"
      animationVariant="pulse"
      ringClassName="border-amber-500/30"
      homePath={homePath}
      homeLabel="Sign in"
    />
  );
}

export default function UnauthorizedPage() {
  return <Unauthorized />;
}
