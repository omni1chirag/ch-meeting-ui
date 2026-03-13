"use client";

import { ErrorPage } from "@/components/shared/error-page";
import { ServerCrash } from "lucide-react";

interface ServerErrorProps {
  message?: string;
  homePath?: string;
}

export function ServerError({
  message = "Something went wrong on our end. We're working to fix it — please try again in a moment.",
  homePath = "/admin",
}: ServerErrorProps) {
  return (
    <ErrorPage
      code={500}
      title="Internal server error"
      description={message}
      icon={<ServerCrash className="text-red-600 dark:text-red-400" />}
      iconContainerClassName="bg-red-500/10"
      animationVariant="bounce"
      ringClassName="border-red-500/20"
      homePath={homePath}
      homeLabel="Home"
    />
  );
}

export default function ServerErrorPage() {
  return <ServerError />;
}
