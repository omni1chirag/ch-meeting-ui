"use client";

import { ErrorPage } from "@/components/shared/error-page";
import { ShieldX } from "lucide-react";

interface ForbiddenProps {
  /** Custom message to show below the heading */
  message?: string;
  /** Where the Home button links */
  homePath?: string;
}

export function Forbidden({
  message = "You don't have permission to view this resource. Contact your administrator if you believe this is an error.",
  homePath = "/admin",
}: ForbiddenProps) {
  return (
    <ErrorPage
      code={403}
      title="Access denied"
      description={message}
      icon={<ShieldX className="text-destructive" />}
      iconContainerClassName="bg-destructive/10"
      animationVariant="ping"
      ringClassName="border-destructive/30"
      homePath={homePath}
      homeLabel="Home"
    />
  );
}

// Default export for Next.js forbidden.tsx / error page pattern
export default function ForbiddenPage() {
  return <Forbidden />;
}
