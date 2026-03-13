"use client";

import { ErrorPage } from "@/components/shared/error-page";
import { Search } from "lucide-react";

interface NotFoundProps {
  /** Where the Home button links — defaults to "/admin" */
  homePath?: string;
  /** Optional override message */
  description?: string;
}

export function NotFound({
  homePath = "/admin",
  description = "The page or resource you're looking for doesn't exist or has been moved. It may have been deleted or the URL might be wrong.",
}: NotFoundProps) {
  return (
    <ErrorPage
      code={404}
      title="Resource not found"
      description={description}
      icon={<Search className="text-muted-foreground animate-pulse" />}
      iconContainerClassName="bg-muted"
      animationVariant="ping"
      ringClassName="border-border/60"
      homePath={homePath}
      homeLabel="Home"
    />
  );
}

// Default export for Next.js not-found.tsx pattern
export default function NotFoundPage() {
  return <NotFound />;
}
