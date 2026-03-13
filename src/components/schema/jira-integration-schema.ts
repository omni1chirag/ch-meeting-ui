import z from "zod";

export const jiraIntegrationSchema = z.object({
    userId: z.string().optional(),
    issueId: z.string(),
    projectId: z.string(),
    assigneeAccountId: z.string(),
    issueTypeId: z.string(),
    defaultProjectId: z.string().optional(),
    defaultParentIssueId: z.string().optional(),
    defaultIssueTypeId: z.string().optional(),
    defaultAssigneeId: z.string().optional(),
});

export type JiraIntegrationForm = z.infer<typeof jiraIntegrationSchema>;