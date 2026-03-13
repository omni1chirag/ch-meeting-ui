import { JiraIntegrationForm } from "@/components/schema/jira-integration-schema";
import { apiClient } from "@/lib/api-client";
import { Issue, IssueType, JiraSite, Project, User } from "@/types/jira";
import { JiraAuthToken } from "@/types/oauth";

export async function createJiraIssue(payload: Issue): Promise<Issue> {
    try {
        const response = await apiClient.post("/integration/jira/issue", payload);
        const data = response.data as Issue;
        return data;
    } catch (error) {
        console.error("Error creating Jira issue:", error);
        throw error;
    }
}

export async function authorizeJiraUser(payload: JiraAuthToken): Promise<boolean> {
    try {
        const response = await apiClient.post("/jira/authorize", payload);
        return response.status === 200;
    } catch (error) {
        console.error("Error authorizing Jira user:", error);
        return false;
    }
}

export async function checkConnection(): Promise<JiraSite> {
    try {
        const response = await apiClient.get(`/integration/jira`);
        return response.data.data as JiraSite;
    } catch (error) {
        console.error("Error checking Jira connection:", error);
        throw error;
    }
}

export async function integrateJira(payload: JiraIntegrationForm): Promise<boolean> {
    try {
        const response = await apiClient.post("/integration/jira", payload);
        return response.status === 200 || response.status === 201;
    } catch (error) {
        console.error("Error integrating Jira:", error);
        return false;
    }
}

export async function getJiraProjects(): Promise<Project[]> {
    try {
        const response = await apiClient.get("/integration/jira/projects");
        return response.data.data as Project[];
    } catch (error) {
        console.error("Error fetching Jira projects:", error);
        throw error;
    }
}

export async function fetchIssueTypesForProject(projectId: string): Promise<IssueType[]> {
    try {

        const response = await apiClient.get("/integration/jira/issuetypes", {
            params: { projectId },
        });
        return response.data.data as IssueType[];
    } catch (error) {
        console.error("Error fetching Jira issue types:", error);
        throw error;
    }
}

export async function fetchIssuesForProject(projectKey: string, issueType: string): Promise<Issue[]> {
    try {
        const response = await apiClient.get("/integration/jira/issues", {
            params: { projectKey, issueType },
        });
        return response.data.data as Issue[];
    } catch (error) {
        console.error("Error fetching Jira issues:", error);
        throw error;
    }
}

export async function fetchAssigneesForProject(projectKey: string): Promise<User[]> {
    try {
        const response = await apiClient.get("/integration/jira/assignees", {
            params: { projectKey },
        });
        return response.data.data as User[];
    } catch (error) {
        console.error("Error fetching Jira assignees:", error);
        throw error;
    }
}


