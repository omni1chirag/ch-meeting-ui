import { ScrollArea } from "@/components/ui/scroll-area";
import { useState } from "react";
import { useLivekitContext } from "../context/livekit-context";
import { ActionPanelEvent, EVENT_ACTION_PANEL } from "../event/event-type";
import { useEvent } from "../event/use-event";
import MeetingScheduleAction from "./actionpanel/MeetingScheduleTask";
import { v7 as uuidv7 } from "uuid";
import JiraIssueAction from "./actionpanel/JiraIssueAction";
import { checkConnection } from "@/services/integration.service";
// import { usePathname } from "next/navigation";

type ActionItem = {
  id: string;
  type: "MEETING" | "TASK";
  payload: Record<string, unknown>;
  triggerTime: Date;
};


export function ActionPanel() {
  const { meetingId, participantId, roomCode } = useLivekitContext();
  const [actions, setActions] = useState<ActionItem[]>([]);
  const handleActionEvent = async ({ data }: ActionPanelEvent) => {
    const entries = Object.entries(data);
    for (const [key, value] of entries) {
      if (key == "meetings" && Array.isArray(value)) {
        setActions((prev) => {
          const next = [...prev];

          value.forEach((action: Record<string, string>) => {
            if (action.task !== "MEETING") return;

            const index = next.findIndex((t) => t.type === "MEETING");

            if (index !== -1) {
              next[index] = {
                ...next[index],
                payload: { ...action },
              };
            } else {
              next.push({
                id: action.id ?? uuidv7(),
                type: action.task,
                payload: { ...action },
                triggerTime: new Date(),
              });
            }
          });

          return next;
        });

      }

      if (key == "jira_issues" && Array.isArray(value)) {
        try {
          const jiraDefaults = await checkConnection();
          setActions((prev) => {
            const next = [...prev];
            value.forEach((issue: Record<string, unknown>) => {
              console.debug("Received Jira Issue Action:", issue);

              // Enrich the issue data with defaults
              const payload = {
                ...issue,
                meetingId,
                projectKey: jiraDefaults.defaultProject.key,
                parentKey: jiraDefaults.defaultParentIssue.key,
                issueTypeName: jiraDefaults.defaultIssueType.name,
                assigneeId: jiraDefaults.defaultAssignee.accountId,

              };

              next.push({
                id: uuidv7(),
                type: "TASK",
                payload: payload,
                triggerTime: new Date(),
              });
            });
            return next;

          });
        } catch (error) {
          console.error("Failed to fetch Jira defaults:", error);
        }
      }
    }

  };

  useEvent<ActionPanelEvent>(EVENT_ACTION_PANEL, handleActionEvent);

  function removeAction(taskId: string) {
    setActions((prev) => prev.filter((task) => task.id !== taskId));
  }

  return (

    <div className="h-full flex flex-col bg-muted/50 border-l border-border min-w-56!">
      {/* Header */}
      <div className="p-3 border-b border-border">
        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
          Suggested Actions
        </h3>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {actions.map((action) => {
            switch (action.type) {
              case "MEETING":
                return (
                  <MeetingScheduleAction
                    key={action.id}
                    meetingId={meetingId}
                    participantId={participantId}
                    data={action.payload}
                    triggerTime={action.triggerTime}
                    onSuccess={() => removeAction(action.id)}
                  />
                );

              case "TASK":
                return (
                  <JiraIssueAction
                    key={action.id}
                    meetingId={meetingId}
                    roomCode={roomCode}
                    participantId={participantId}
                    data={action.payload}
                    onSuccess={() => removeAction(action.id)}
                  />
                );
              default:
                return null;
            }
          })}
        </div>
      </ScrollArea>
    </div>
  );







}
