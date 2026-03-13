import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

export function useJiraAuth() {
    const pathname = usePathname();
    const [showAuthPrompt, setShowAuthPrompt] = useState(false);
    const [jiraConnected, setJiraConnected] = useState(false);

    const connectJira = useCallback(() => {
        const width = 600;
        const height = 700;

        // Calculate the position of the screen's center
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;

        const authUrl = `/integrations/jira/auth?returnTo=${encodeURIComponent(pathname)}`;

        // Pass the calculated top and left to the features string
        window.open(
            authUrl,
            "_blank",
            `width=${width},height=${height},left=${left},top=${top},status=no,menubar=no,toolbar=no`
        );

        setShowAuthPrompt(false);
    }, [pathname]);

    useEffect(() => {
        const handler = (event: MessageEvent) => {
            if (event.data?.type === "JIRA_CONNECTED") {
                setJiraConnected(true);
                toast.success("Jira connected!");
            }
        };

        window.addEventListener("message", handler);
        return () => window.removeEventListener("message", handler);
    }, []);

    return {
        showAuthPrompt,
        setShowAuthPrompt,
        connectJira,
        jiraConnected,
        setJiraConnected
    };
}