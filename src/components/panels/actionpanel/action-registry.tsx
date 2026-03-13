import JiraIssueAction from "./JiraIssueAction";
import MeetingScheduleAction from "./MeetingScheduleTask";

export const ACTION_COMPONENTS: Record<string, React.ComponentType<any>> = {
  MEETING: MeetingScheduleAction,
  TASK: JiraIssueAction,
  // ADD_NEW_TYPE_HERE: NewComponent,
};