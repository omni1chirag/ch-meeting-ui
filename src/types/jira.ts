
export interface Issue {
    id: string;
    key: string;
    self: string;
    projectKey: string;
    parentKey?: string;
    summary: string;
    description: string;
    issueTypeName: string;
    assigneeId?: string;
    duedate?: Date;
    fields?: Fields;
    expand?: string;
    meetingId?: string;
    meetingActionId?: string;
    transactionId?: string;
}

export interface Fields {
    summary: string;
    assignee?: User;
    priority?:Priority;
    status?: Status;

}

export interface Status {
    self: string;
    description: string;
    iconUrl: string;
    name: string;
    id: string;
    statusCategory: StatusCategory;
}

export interface StatusCategory {
    self: string;
    id: number;
    key: string;
    colorName: string;
    name: string;
}

export interface Priority {
    self: string;
    iconUrl: string;
    name: string;
    id: string;
}

export interface Project {
    id: string;
    key: string;
    self: string;
    name: string;
    expand: string;
    avatarUrls: AvtarUrls;
    projectTypeKey: string;
    simplified: boolean;
    style: string;
    isPrivate: boolean;
    properties: any;
    entityId: string;
    uuid: string;
}

export interface User {
    self: string;
    accountId: string;
    accountType: string;
    emailAddress: string;
    avatarUrls: AvtarUrls;
    displayName: string;
    active: boolean;
    timeZone: string;
    locale: string;
}

export interface AvtarUrls {
    "48x48": string;
    "24x24": string;
    "16x16": string;
    "32x32": string;
}

export interface IssueType {
    self: string;
    id: string;
    description: string;
    iconUrl: string;
    name: string;
    untranslatedName: string;
    subtask: boolean;
    avatarId: number;
    hierarchyLevel: number;
    scope: Scope;
}

export interface Scope {
    type: string;
    project: Project;
}

export interface JiraSite {
    id: string; //cloudid
    name: string;
    url: string;
    scopes: String[];
    avatarUrl: string;
    defaultProject: Project;
    defaultAssignee: User;
    defaultIssueType: IssueType;
    defaultParentIssue: Issue;
    defaultProjectId: string; //uuid
    defaultAssigneeId: string; //uuid
    defaultIssueTypeId: string; //uuid
    defaultParentIssueId: string; //uuid

}



