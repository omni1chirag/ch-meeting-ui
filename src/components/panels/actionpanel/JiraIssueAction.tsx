import { Card, CardAction, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Calendar, Link, PanelsTopLeft, User, Workflow } from "lucide-react";
import { DateTimePicker } from "@/components/ui/datetime-picker";
import { useUser } from "@/components/context/user-context";
import { CommonSelect } from "@/components/fields/common-select";
import { Issue } from "@/types/jira";
import { Button } from "@/components/ui/button";
import { createJiraIssue } from "@/services/integration.service";
import { toast } from "sonner";
import { useJiraAuth } from "@/hooks/use-jira-auth";
import { JiraAuthModal } from "@/app/(home)/integrations/jira/auth/jira-auth-modal";


type ActionProps = {
    data: Record<string, unknown>;
    meetingId: string;
    roomCode: string |null;
    participantId: string;
    triggerTime?: Date;
    onSuccess: () => void;
}

export default function JiraIssueAction({
    data, meetingId, roomCode, triggerTime = new Date(), onSuccess
}: ActionProps) {
    const [isEditMode, setIsEdit] = useState(false);
    const [title, setTitle] = useState("Create Jira Issue");
    const [tempTitle, setTempTitle] = useState(title);
    const [timeLabel, setTimeLabel] = useState("Just now");
    const [dueDate, setDueDate] = useState<Date>(data.duedate ? new Date(data.duedate as Date) : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)); // Due in 3 days
    const [isEditDesc, setIsEditDesc] = useState(false);
    const [description, setDescription] = useState("");
    const [tempDesc, setTempDesc] = useState(description);
    const { user } = useUser();
    const userTimezone = user?.preference?.timezone || "UTC";
    // const [jiraProject, setJiraProject] = useState<Project>();
    const [assignee, setAssignee] = useState<string>("712020:f02575af-d4e5-4515-b14a-10ea2d09cb3b");
    const [parentIssuekey, setParentIssueKey] = useState<string>();
    const [issueTypeName, setIssueTypeName] = useState<string>();
    const [errors, setErrors] = useState<{
        dateTime?: string;
        project?: string;
    }>({});
    const currentErrors = getValidationErrors();
    const isInvalid = Object.keys(currentErrors).length > 0;
    const { showAuthPrompt, setShowAuthPrompt, connectJira } = useJiraAuth();

    const assigneeOptions = [
        { displayName: "Chirag", accountId: "712020:f02575af-d4e5-4515-b14a-10ea2d09cb3b" },
        { displayName: "Jay Bansod", accountId: "712020:e74f7b7c-c9c2-4ddc-8c19-c3ea071a1ea0" },
        { displayName: "Rushikesh", accountId: "712020:b573507d-8633-4bea-8386-c974bfa98347" },
        { displayName: "Mittal Kumavat", accountId: "712020:9a8f1fa3-bed9-477f-9523-4b6e8a24a31f" },
        { displayName: "Vipul Prajapati", accountId: "712020:7d7ae41e-9391-4ec9-b86a-0dbd120f46fa" },
    ];


    // console.debug("jira issue action participant:", participantId);

    // Change validate to return the error object instead of setting state
    function getValidationErrors() {
        const nextErrors: { dateTime?: string; project?: string; issueCreated?: string } = {};
        const selectedDate = new Date(dueDate);
        const now = new Date();

        if (isNaN(selectedDate.getTime())) {
            nextErrors.dateTime = "Invalid date & time";
        } else if (selectedDate.getTime() < now.getTime() - 60_000) {
            nextErrors.dateTime = "Date & time cannot be in the past";
        }

        if (data.is_done == true) {
            nextErrors.issueCreated = "Issue is already marked as done";
        }

        // if (!jiraProject) {
        //     nextErrors.project = "Please select a Jira project";
        // }
        return nextErrors;
    }

    useEffect(() => {
        setDescription(data.description as string || "");
        setTitle(data.summary as string || "Create Jira Issue");
        setDueDate(data.duedate ? new Date(data.duedate as Date) : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000));
        setParentIssueKey(data.parentKey as string);
    }, [data]);

    useEffect(() => {
        const updateTimeLabel = async () => {
            const now = new Date();

            const diffMs = triggerTime.getTime() - now.getTime();
            const diffMin = Math.round(diffMs / 60000);

            if (Math.abs(diffMin) < 1) {
                setTimeLabel("Just now");
            } else if (diffMin > 0) {
                setTimeLabel(`In ${diffMin}m`);
            } else {
                setTimeLabel(`${Math.abs(diffMin)}m ago`);
            }
        };
        updateTimeLabel();
        const interval = setInterval(updateTimeLabel, 60_000);

        return () => clearInterval(interval);
    }, [triggerTime]);
    useEffect(() => {
        setParentIssueKey(data.parentKey as string);
    }, []);

    useEffect(() => {
        setIssueTypeName(data.issueTypeName as string);
    }, []);

    async function createJiraTask() {

        const json: Issue = {
            id: null!,
            key: null!,
            self: null!,
            summary: data.summary as string,
            description: data.description as string,
            projectKey: data.projectKey as string,
            parentKey: data.parentKey as string,
            issueTypeName: data.issueTypeName as string,
            assigneeId: assignee,
            duedate: dueDate,
            meetingId: meetingId,
            meetingActionId: data.meeting_action_id as string,
            transactionId: roomCode as string,
        };

        try {
            const success = await createJiraIssue(json);
            if (success) {
                console.log("Jira issue created!:", success);
                toast.success("Jira issue created ");
                onSuccess();
            }

        } catch (error: any) {
            if (error.message === "JIRA_OAUTH_REQUIRED") {
                setShowAuthPrompt(true);
            } else {
                toast.error(error.data?.message || "Failed to create Jira issue");
                console.error("Error creating Jira issue:", error);
            }
        }
    }

    return (
        <div className="animate-in slide-in-from-right-2 fade-in duration-300">
            <Card className="p-3 border-border space-y-4 gap-1">
                <CardHeader className="px-1 mb-0! border-b-2">
                    <div className="flex justify-between items-center">
                        {
                            isEditMode ? (
                                <input
                                    autoFocus
                                    value={tempTitle}
                                    onChange={(e) => setTempTitle(e.target.value)}
                                    onBlur={() => {
                                        const finalValue = tempTitle.trim() || "Create Jira Issue";
                                        setTitle(finalValue);
                                        setTempTitle(finalValue);
                                        setIsEdit(false);
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            const finalValue = tempTitle.trim() || "Create Jira Issue";
                                            setTitle(finalValue);
                                            setTempTitle(finalValue);
                                            setIsEdit(false);
                                        }

                                        if (e.key === "Escape") {
                                            setTempTitle(title); // revert
                                            setIsEdit(false);
                                        }
                                    }}
                                    className="text-[14px] font-medium bg-transparent outline-none border-b border-border focus:border-primary w-full max-w-[220px]"
                                />
                            ) : (
                                <span
                                    className="text-[14px] font-medium cursor-pointer hover:opacity-80"
                                    onClick={() => setIsEdit(true)}
                                    title="Click to edit"
                                >
                                    {title}
                                </span>
                            )
                        }
                        <Badge
                            variant="outline"
                            className="text-muted-foreground text-[10px]"
                        >
                            {timeLabel}
                        </Badge>
                    </div>
                </CardHeader>
                <div className="px-1">
                    {
                        isEditDesc ? (
                            <textarea
                                autoFocus
                                value={tempDesc}
                                onChange={(e) => setTempDesc(e.target.value)}
                                onBlur={() => {
                                    const finalValue = tempDesc.trim();
                                    setDescription(finalValue);
                                    setTempDesc(finalValue);
                                    setIsEditDesc(false);
                                }}
                                onKeyDown={(e) => {
                                    //Enter saves, Shift+Enter new line, Escape cancels
                                    if (e.key === "Enter" && !e.shiftKey) {
                                        e.preventDefault();
                                        const finalValue = tempDesc.trim();
                                        setDescription(finalValue);
                                        setTempDesc(finalValue);
                                        setIsEditDesc(false);
                                    }
                                    if (e.key === "Escape") {
                                        setTempDesc(description); // revert
                                        setIsEditDesc(false);
                                    }
                                }}
                                className="w-full text-xs text-foreground bg-transparent outline-none border border-border rounded-md p-2 focus:border-primary resize-none"
                                rows={3}
                                placeholder="Add description..."
                            />
                        ) : (
                            <CardDescription
                                className="text-xs text-foreground cursor-pointer hover:opacity-80"
                                onClick={() => setIsEditDesc(true)}
                                title="Click to edit"
                            >
                                {description || (
                                    <span className="text-muted-foreground">Add description...</span>
                                )}
                            </CardDescription>
                        )
                    }
                </div>

                <CardContent className="p-0 space-y-2 px-1">
                    <div className="space-y-1">
                        <label className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Due Date
                        </label>
                        <DateTimePicker
                            timezone={userTimezone}
                            value={dueDate as unknown as string}
                            onChange={setDueDate as unknown as (date: string) => void}
                        />
                        {errors.dateTime && (
                            <p className="text-sm text-red-600">{errors.dateTime}</p>
                        )}
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs text-muted-foreground flex items-center gap-1">
                            <User className="w-3 h-3" />
                            Assignee
                        </label>
                        <CommonSelect
                            placeholder="Select Assignee"
                            value={String(assignee)}
                            options={assigneeOptions.map((option) => ({
                                label: option.displayName,
                                value: option.accountId
                            }))}
                            onChange={(value) => {
                                setAssignee(value);
                            }}
                        />
                    </div>
                    {
                        (
                            <div className="space-y-1">
                                <label className="text-xs text-muted-foreground flex items-center gap-1">
                                    <PanelsTopLeft className="w-3 h-3" />
                                    Project
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    <Badge
                                        key={data.projectKey as string || "unknown"}
                                        variant="outline"
                                        className="text-muted-foreground text-[10px]"
                                    >
                                        {data.projectKey as string || "unknown"}
                                    </Badge>
                                </div>
                                {errors.project && (
                                    <p className="text-sm text-red-600">{errors.project}</p>
                                )}
                            </div>
                        )
                    }

                    {
                        parentIssuekey && (
                            <div className="space-y-1">
                                <label className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Workflow className="w-3 h-3" />
                                    Parent Issue
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    <Badge
                                        key={parentIssuekey}
                                        variant="outline"
                                        className="text-muted-foreground text-[10px]"
                                    >
                                        {parentIssuekey}
                                    </Badge>
                                </div>
                            </div>
                        )
                    }

                    {
                        issueTypeName && (
                            <div className="space-y-1">
                                <label className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Link className="w-3 h-3" />
                                    Issue Type
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    <Badge
                                        key={issueTypeName}
                                        variant="outline"
                                        className="text-muted-foreground text-[10px]"
                                    >
                                        {issueTypeName}
                                    </Badge>
                                </div>
                            </div>
                        )
                    }
                </CardContent>
                <CardAction className="px-1 w-full">
                    <Button
                        size="sm"
                        className="w-full"
                        // Force isInvalid to be a strict boolean
                        disabled={!!isInvalid || !!currentErrors.issueCreated}
                        onClick={() => {
                            setErrors(currentErrors);
                            if (!isInvalid && !currentErrors.issueCreated) createJiraTask();
                        }}
                    >
                        {currentErrors.issueCreated ? "Issue already done" : "Create Issue"}
                    </Button>
                </CardAction>
            </Card>

            {showAuthPrompt && (
                <JiraAuthModal onClose={() => setShowAuthPrompt(false)} onConnect={connectJira} />
            )
            }
        </div>
    );
}