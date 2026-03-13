"use client";

import { ErrorPage } from "@/components/shared/error-page";
import { WifiOff } from "lucide-react";

interface ServiceUnavailableProps {
  message?: string;
  homePath?: string;
}

export function ServiceUnavailable({
  message = "The service is temporarily unavailable due to maintenance or high load. Please try again shortly.",
  homePath = "/admin",
}: ServiceUnavailableProps) {
  return (
    <ErrorPage
      code={503}
      title="Service unavailable"
      description={message}
      icon={<WifiOff className="text-blue-600 dark:text-blue-400" />}
      iconContainerClassName="bg-blue-500/10"
      animationVariant="float"
      ringClassName="border-blue-500/20"
      homePath={homePath}
      homeLabel="Home"
    />
  );
}

export default function ServiceUnavailablePage() {
  return <ServiceUnavailable />;
}
