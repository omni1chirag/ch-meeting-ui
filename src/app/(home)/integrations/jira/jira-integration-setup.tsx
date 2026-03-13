import { CommonSelect } from "@/components/fields/common-select";
import { JiraIntegrationForm, jiraIntegrationSchema } from "@/components/schema/jira-integration-schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { useJiraAuth } from "@/hooks/use-jira-auth";
import { cn } from "@/lib/utils";
import { checkConnection, fetchAssigneesForProject, fetchIssuesForProject, fetchIssueTypesForProject, getJiraProjects, integrateJira } from "@/services/integration.service";
import { Issue, IssueType, Project, User } from "@/types/jira";
import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeAlert, BadgeCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

type JiraIntegrationFormProps = React.ComponentProps<"div"> & {
  profile?: JiraIntegrationForm;
};

export function JiraIntegrationSetup({
  className,
  ...props
}: JiraIntegrationFormProps) {
  const { handleSubmit, control, reset, setValue, formState: { errors, isSubmitting } } = useForm<JiraIntegrationForm>({
    resolver: zodResolver(jiraIntegrationSchema),
    defaultValues: {
      projectId: "",
      issueTypeId: "",
      issueId: "",
      assigneeAccountId: "",
      defaultProjectId: "",
      defaultParentIssueId: "",
      defaultIssueTypeId: "",
      defaultAssigneeId: "",
    },
  });

  const { connectJira, jiraConnected, setJiraConnected } = useJiraAuth();
  
  // Only keep state for dropdown lists
  const [projects, setProjects] = useState<Project[]>([]);
  const [issueTypes, setIssueTypes] = useState<IssueType[]>([]);
  const [parentIssues, setParentIssues] = useState<Issue[]>([]);
  const [assignees, setAssignees] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  // Extracted fetchers for better reusability without state dependencies
  const fetchIssues = useCallback(async (projectKey: string, issueTypeName: string) => {
    try {
      const data = await fetchIssuesForProject(projectKey, issueTypeName);
      setParentIssues(data || []);
    } catch (error) {
      toast.error("Failed to load parent issues");
    }
  }, []);

  const fetchAssignees = useCallback(async (projectKey: string) => {
    try {
      const data = await fetchAssigneesForProject(projectKey);
      setAssignees(data || []);
    } catch (error) {
      toast.error("Failed to load assignees");
    }
  }, []);

  const fetchIssueTypes = useCallback(async (project: Project) => {
    if (!project || !project.id) return;
    try {
      const data = await fetchIssueTypesForProject(project.id);
      setIssueTypes(data || []); 

      if (data && data.length > 0) {
        // const topIssue = data.reduce((prev, current) =>
        //   (prev.hierarchyLevel > current.hierarchyLevel) ? prev : current, data[0]);

        fetchIssues(project.key || "","Epic");
        fetchAssignees(project.key || "");
      }
    } catch (error) {
      toast.error("Failed to load issue types");
    }
  }, [fetchIssues, fetchAssignees]);

  const fetchProjects = useCallback(async () => {
    try {
      const data = await getJiraProjects();
      setProjects(data || []);
    } catch (error) {
      toast.error("Failed to load Jira projects");
    }
  }, []);

  const checkJiraIntergration = useCallback(async () => {
    try {
      setLoading(true);
      const res = await checkConnection();
      const data = res; // Adjusted based on your previous API payload structure

      if (data && data.id != null) {
        setJiraConnected(true);
        
        reset({
          projectId: data.defaultProject?.id || "",
          issueTypeId: data.defaultIssueType?.id || "",
          issueId: data.defaultParentIssue?.id || "",
          assigneeAccountId: data.defaultAssignee?.accountId || "",
          defaultProjectId: data.defaultProjectId || "",
          defaultParentIssueId: data.defaultParentIssueId || "",
          defaultIssueTypeId: data.defaultIssueTypeId || "",
          defaultAssigneeId: data.defaultAssigneeId || "",
        });

        // Hydrate dropdown lists based on API response
        if (data.defaultProject) {
          fetchIssueTypes(data.defaultProject);
          fetchAssignees(data.defaultProject.key);
        }

        if (data.defaultIssueType && data.defaultProject) {
          fetchIssues(data.defaultProject.key, "Epic");
        }
      }
    } catch (error) {
      console.error("Error checking Jira connection:", error);
    } finally {
      setLoading(false);
    }
  }, [reset, setJiraConnected, fetchIssueTypes, fetchAssignees, fetchIssues]);

  useEffect(() => {
    checkJiraIntergration();
  }, [checkJiraIntergration]);

  useEffect(() => {
    if (jiraConnected) {
      fetchProjects();
    }
  }, [jiraConnected, fetchProjects]);

  async function onSubmit(values: JiraIntegrationForm) {
    const success = await integrateJira(values);

    // const jiraSite = {} as JiraSite; // Placeholder, adjust based on actual response structure
    if (success) {
      toast.success("Jira integration successful!");
    } else {
      toast.error("Failed to integrate Jira. Please try again.");
    }
  }

  // Calculate filtered issue types
  const highestHierarchyIssue = issueTypes.reduce((prev, current) => {
    return (prev.hierarchyLevel > current.hierarchyLevel) ? prev : current;
  }, issueTypes[0] || {} as IssueType);

  const filteredIssueTypes = highestHierarchyIssue.id
    ? issueTypes.filter(issue => issue.id !== highestHierarchyIssue.id)
    : issueTypes;

  return (
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Jira Integration</CardTitle>
          <CardDescription>
            Connect your Jira account to sync your issues and stay updated on
            your project progress.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            {loading ? (
              <p className="text-sm text-muted-foreground">Checking Jira authentication status...</p>
            ) : jiraConnected ? (
              <label className="text-green-500 flex items-center gap-1 font-medium">
                <BadgeCheck className="w-5 h-5" />
                Jira is authenticated.
              </label>
            ) : (
              <div>
                <label className="text-yellow-600 flex items-center gap-1 mb-3 font-medium">
                  <BadgeAlert className="w-5 h-5" />
                  You are currently not authenticated on Jira.
                </label>
                <Button type="button" onClick={connectJira}>
                  Authenticate
                </Button>
              </div>
            )}
          </div>

          {/* Only show the form if connected */}
          {jiraConnected && (
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <FieldGroup>
                <Field className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Field className="col-start-1">
                    <FieldLabel htmlFor="defaultProject">
                      Default Project<span className="text-red-500">*</span>
                    </FieldLabel>
                    <Controller
                      name="projectId"
                      control={control}
                      render={({ field }) => (
                        <CommonSelect
                          mandatory={true}
                          placeholder="Select default project"
                          value={String(field.value ?? "")}
                          options={projects.map((option) => ({
                            label: option.name,
                            value: option.id,
                          }))}
                          onChange={(value) => {
                            const projectId = String(value);
                            field.onChange(projectId);
                            
                            // Reset dependent fields when project changes
                            setValue("issueTypeId", "");
                            setValue("issueId", "");
                            setValue("assigneeAccountId", "");
                            setParentIssues([]);

                            const selectedProject = projects.find((p) => p.id === projectId);
                            if (selectedProject) {
                              fetchIssueTypes(selectedProject);
                              fetchAssignees(selectedProject.key);
                            }
                          }}
                        />
                      )}
                    />
                  </Field>

                  <Field className="col-start-1 sm:col-start-2">
                    <FieldLabel htmlFor="defaultIssueType">
                      Default Issue Type<span className="text-red-500">*</span>
                    </FieldLabel>
                    <Controller
                      name="issueTypeId"
                      control={control}
                      render={({ field }) => (
                        <CommonSelect
                          mandatory={true}
                          placeholder="Select default issue type"
                          value={String(field.value ?? "")}
                          options={filteredIssueTypes.map((option) => ({
                            label: option.name,
                            value: option.id,
                          }))}
                          onChange={(value) => {
                            const issueTypeId = String(value);
                            field.onChange(issueTypeId);

                            // Reset parent issue when issue type changes
                            setValue("issueId", "");

                            // Fetch new issues based on type
                            const selectedType = issueTypes.find(i => i.id === issueTypeId);
                            // We need to look up the currently selected project's key to fetch issues
                            const currentProjectId = control._formValues.projectId;
                            const currentProject = projects.find(p => p.id === currentProjectId);
                            
                            if (selectedType && currentProject) {
                              fetchIssues(currentProject.key, "Epic");
                            }
                          }}
                        />
                      )}
                    />
                  </Field>

                  <Field className="col-start-1 lg:col-start-3">
                    <FieldLabel htmlFor="defaultParentIssue">
                      Default Parent Issue<span className="text-red-500">*</span>
                    </FieldLabel>
                    <Controller
                      name="issueId"
                      control={control}
                      render={({ field }) => (
                        <CommonSelect
                          mandatory={true}
                          placeholder="Select default parent issue"
                          value={String(field.value ?? "")}
                          options={parentIssues.map((option) => ({
                            label: option.fields?.summary + (option.key ? ` (${option.key})` : ""),
                            value: option.id,
                          }))}
                          onChange={(value) => field.onChange(String(value))}
                        />
                      )}
                    />
                  </Field>

                  <Field className="col-start-1 sm:col-start-2 lg:col-start-1 justify-center">
                    <FieldLabel htmlFor="defaultAssignee">
                      Default Assignee<span className="text-red-500">*</span>
                    </FieldLabel>
                    <Controller
                      name="assigneeAccountId"
                      control={control}
                      render={({ field }) => (
                        <CommonSelect
                          mandatory={true}
                          placeholder="Select default assignee"
                          value={String(field.value ?? "")}
                          options={assignees.map((option) => ({
                            label: option.displayName,
                            value: option.accountId,
                          }))}
                          onChange={(value) => field.onChange(String(value))}
                        />
                      )}
                    />
                  </Field>
                </Field>

                {errors.root && (
                  <p className="text-sm text-destructive text-center font-medium">
                    {errors.root.message}
                  </p>
                )}

                <Field>
                  <div className="pt-2 flex justify-end gap-3">
                    <Button type="submit" disabled={isSubmitting || !jiraConnected}>
                      {isSubmitting ? "Updating..." : "Update Integration"}
                    </Button>
                  </div>
                </Field>
              </FieldGroup>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}