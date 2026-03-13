"use client";

import { useUser } from "@/components/context/user-context";
import { JiraIntegrationSetup } from "./jira/jira-integration-setup";

export default function Page() {
    const { user } = useUser();

    if (!user) return null;
    return (
        <div className="flex flex-1 flex-col gap-4 p-4">
          <JiraIntegrationSetup  />
        </div>
      );
}