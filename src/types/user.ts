export interface UserListResponse {
  userId: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  roleName: string;
  email: string;
  active: boolean;
}

export interface UserPreference {
  recordingEnabled: boolean;
  transcriptionEnabled: boolean;
  translationEnabled: boolean;
  timezone?: string | undefined;
  languageCode?: string | undefined;
  chatColorTheme?: string | undefined;
  themeColor?: "light" | "dark" | "system" | undefined;
  accentColor?: "slate" | "blue" | "violet" | undefined;
}

export interface UserProfile {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string | undefined;
  mobileNumber?: string | undefined;
  roleName: string;
  preference: UserPreference;
}

export interface UserProfileRequest {
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string | undefined;
  mobileNumber?: string | undefined;
  preference: UserPreference;
}

export interface User {
  userId: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  mobileNumber?: string;
  active: boolean;
  deleted: boolean;
  avatarUrl?: string;
  roleId: string;
}

export interface SignupRequest {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  mobileNumber?: string | undefined;
}

// export interface SessionUser {
//   username: string;
//   userId: string;
//   firstName: string;
//   lastName: string;
// }

// types/user.ts - ADD TO EXISTING FILE

export type RoleType = "SUPER_ADMIN" | "ADMIN" | "USER" | "OMD" | "GUEST_USER";

export interface Permission {
  permissionId: string;
  permissionKey: string;
  permissionName: string;
  resource: string;
  action: string;
}

export interface UserProfile {
  userId: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string | undefined;
  mobileNumber?: string | undefined;
  
  // Role info
  roleName: string;
  roleType: RoleType;
  roleId: string;
  
  // Organization context
  organizationId?: string | null; // null for super admin/guest
  teamId?: string | null;
  
  // Session info
  sessionId: string;
  
  // PBAC - Permissions
  permissions?: string[]; // e.g., ["meeting.create", "user.read"]
  resourceScopes?: string[]; // e.g., ["own", "team", "organization"]
  
  // User preferences
  preference: UserPreference;
}

export interface SessionUser {
  username: string;
  userId: string;
  firstName: string;
  lastName: string;
  organizationId?: string | null;
  sessionId: string;
  roles?:Array<string>;
  permissions?: Array<string>;
}
