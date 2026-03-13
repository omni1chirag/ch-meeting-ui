// ==================== ENUMS & PRIMITIVES ====================

export type TargetScope = "SELF" | "TEAM" | "ORG" | "GLOBAL";
export type PlanType = "FREE" | "PRO" | "BUSINESS" | "ENTERPRISE";
export type OverrideEffect = "ALLOW" | "DENY";

// ==================== PERMISSIONS ====================

export interface Permission {
  permissionId: string;
  resource: string;
  action: string;
  target: TargetScope;
  condition?: string;
  permissionKey: string;
  description?: string;
  category?: string;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface PermissionGroupResponse {
  total: number;
  groups: CategoryGroup[];
}

export interface CategoryGroup {
  category: string;
  displayName: string;
  icon: string;
  count: number;
  permissions: Permission[];
}

export interface CreatePermissionRequest {
  resource: string;
  action: string;
  target: string;
  condition?: string;
  description?: string;
  category?: string;
}

export interface PaginatedPermissionsResponse {
  content: Permission[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== ROLES ====================

export interface Role {
  roleId: string;
  organizationId: string;
  roleName: string;
  displayName: string;
  description?: string;
  active: boolean;
  permissionCount: number;
  previewPermissions?: string[];
  permissions?: RolePermissionDetail[];
  createdAt: string;
  updatedAt?: string;
}

export interface RolePermissionDetail {
  rolePermissionId: string;
  scopeLevel: TargetScope;
  permission: Permission;
}

export interface CreateRoleRequest {
  organizationId: string;
  roleName: string;
  displayName: string;
  description?: string;
}

export interface AssignPermissionsRequest {
  permissions: PermissionEntry[];
}

export interface PermissionEntry {
  permissionId: string;
  scopeLevel: TargetScope;
}

export interface PaginatedRolesResponse {
  content: Role[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== USERS ====================

/**
 * Used in the admin user table — matches AdminUserListResponse from backend.
 */
export interface User {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
  department?: string;
  roleName?: string;          // from User.role.displayName
  roleDisplayName?: string;
  active: boolean;
  overrideCount: number;
}

/**
 * Full user detail — matches AdminUserDetailResponse from backend.
 */
export interface AdminUserDetail {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  avatarUrl?: string;
  department?: string;
  active: boolean;
  baseRole?: BaseRoleInfo;
  overrides: UserOverride[];
  effectivePermissions: EffectivePermission[];
}

// Kept for backward compat — same shape as AdminUserDetail
// export type UserDetail = AdminUserDetail;

export interface BaseRoleInfo {
  roleId: string;
  roleName: string;
  displayName: string;
  permissionCount: number;
}

export interface UserOverride {
  userPolicyId: string;
  effect: OverrideEffect;
  resourceId?: string;
  reason?: string;
  expiresAt?: string;
  grantedBy: string;
  grantedAt: string;
  permission: Permission;
}

export interface EffectivePermission {
  permissionKey: string;
  description?: string;
  source: string;
  effect: OverrideEffect;
}

export interface CreateOverrideRequest {
  permissionId: string;
  effect: OverrideEffect;
  resourceId?: string;
  reason?: string;
  expiresAt?: string;
}

/**
 * For creating a new user via POST /users.
 * Matches backend CreateUserRequest — all required fields must be provided.
 */
export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  username: string;          // required by backend validation
  email: string;
  mobileNumber?: string;
  roleId: string;            // system-level role UUID
  avatarUrl?: string;
  // Optional org context — creates membership atomically in same transaction
  password?: string;
  organizationId?: string;
  membershipRoleId?: string; // org-scoped role for the membership
  teamId?: string;
}

/**
 * For updating a user via PUT /users/{userId}.
 * Backend reuses CreateUserRequest for PUT — all fields sent.
 */
// export type UpdateUserRequest = CreateUserRequest;

export interface PaginatedUsersResponse {
  content: User[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== ORGANIZATIONS ====================

export interface Organization {
  organizationId: string;
  name: string;
  slug: string;
  description?: string;
  planType: PlanType;
  maxUsers?: number;
  maxTeams?: number;
  active: boolean;
  userCount: number;
  teamCount: number;
  roleCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateOrganizationRequest {
  name: string;
  description?: string;
  planType?: PlanType;
  maxUsers?: number;
  maxTeams?: number;
}

export interface PaginatedOrganizationsResponse {
  content: Organization[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== TEAMS ====================

export interface Team {
  teamId: string;
  name: string;
  description?: string;
  organizationId: string;
  parentTeamId?: string;
  teamType?: string;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateTeamRequest {
  name: string;
  description?: string;
  organizationId: string;
  parentTeamId?: string;
  teamType?: string;
}

export interface PaginatedTeamsResponse {
  content: Team[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== MEMBERSHIPS ====================

export interface Membership {
  id: string;
  membershipId?: string;
  userId: string;
  organizationId: string;
  organizationName?: string;
  teamId?: string;
  teamName?: string;
  roleId?: string;
  roleName?: string;
  status: string;
  ownerType: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMembershipRequest {
  userId: string;
  organizationId: string;
  teamId?: string;
  roleId?: string;
  status?: string;
  ownerType?: string;
  ownerId?: string;
}

export interface UpdateMembershipRoleRequest {
  roleId: string;
}

export interface PaginatedMembershipsResponse {
  content: Membership[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== INVITATIONS ====================

export interface Invitation {
  invitationId: string;
  email: string;
  organizationId: string;
  organizationName?: string;
  roleId?: string;
  roleName?: string;
  roleDisplayName?: string;
  teamId?: string;
  teamName?: string;
  status: string;
  expiresAt: string;
  createdAt: string;
  invitedBy?: string;
}

export interface SendInvitationRequest {
  email: string;
  organizationId: string;
  roleId?: string;
  teamId?: string;
}

export interface InvitationValidationResponse {
  email: string;
  organizationName: string;
  roleName: string;
  roleDisplayName: string;
  teamName?: string;
  requiresRegistration: boolean;
  expiresAt: string;
}

export interface AcceptInvitationRequest {
  token: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  password?: string;
}

export interface PaginatedInvitationsResponse {
  content: Invitation[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== USER SEARCH (for membership dialog) ====================

/**
 * Lightweight user result from GET /users/search?query=...
 * Used in the user-search combobox in membership/invite dialogs.
 */
export interface UserSearchResult {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
}

// ==================== PERMISSIONS ====================

export interface Permission {
  permissionId: string;
  resource: string;
  action: string;
  target: TargetScope;
  condition?: string;
  permissionKey: string;
  description?: string;
  category?: string;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface PermissionGroupResponse {
  total: number;
  groups: CategoryGroup[];
}

export interface CategoryGroup {
  category: string;
  displayName: string;
  icon: string;
  count: number;
  permissions: Permission[];
}

export interface CreatePermissionRequest {
  resource: string;
  action: string;
  target: string;
  condition?: string;
  description?: string;
  category?: string;
}

export interface PaginatedPermissionsResponse {
  content: Permission[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== ROLES ====================

export interface Role {
  roleId: string;
  organizationId: string;
  roleName: string;
  displayName: string;
  description?: string;
  active: boolean;
  permissionCount: number;
  previewPermissions?: string[];
  permissions?: RolePermissionDetail[];
  createdAt: string;
  updatedAt?: string;
}

export interface RolePermissionDetail {
  rolePermissionId: string;
  scopeLevel: TargetScope;
  permission: Permission;
}

export interface CreateRoleRequest {
  organizationId: string;
  roleName: string;
  displayName: string;
  description?: string;
}

export interface AssignPermissionsRequest {
  permissions: PermissionEntry[];
}

export interface PermissionEntry {
  permissionId: string;
  scopeLevel: TargetScope;
}

export interface PaginatedRolesResponse {
  content: Role[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== USERS ====================

/**
 * Used in the admin user table — matches AdminUserListResponse from backend.
 */
export interface User {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
  department?: string;
  roleName?: string;          // from User.role.displayName
  roleDisplayName?: string;
  active: boolean;
  overrideCount: number;
}

/**
 * Full user detail — matches AdminUserDetailResponse from backend.
 */
export interface AdminUserDetail {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  avatarUrl?: string;
  department?: string;
  active: boolean;
  baseRole?: BaseRoleInfo;
  overrides: UserOverride[];
  effectivePermissions: EffectivePermission[];
}

// Kept for backward compat — same shape as AdminUserDetail
export type UserDetail = AdminUserDetail;

export interface BaseRoleInfo {
  roleId: string;
  roleName: string;
  displayName: string;
  permissionCount: number;
}

export interface UserOverride {
  userPolicyId: string;
  effect: OverrideEffect;
  resourceId?: string;
  reason?: string;
  expiresAt?: string;
  grantedBy: string;
  grantedAt: string;
  permission: Permission;
}

export interface EffectivePermission {
  permissionKey: string;
  description?: string;
  source: string;
  effect: OverrideEffect;
}

export interface CreateOverrideRequest {
  permissionId: string;
  effect: OverrideEffect;
  resourceId?: string;
  reason?: string;
  expiresAt?: string;
}

/**
 * For creating a new user via POST /users.
 * Matches backend CreateUserRequest — all required fields must be provided.
 */
export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  username: string;          // required by backend validation
  email: string;
  mobileNumber?: string;
  roleId: string;            // system-level role UUID
  avatarUrl?: string;
  // Optional org context — creates membership atomically in same transaction
  password?: string;
  organizationId?: string;
  membershipRoleId?: string; // org-scoped role for the membership
  teamId?: string;
}

/**
 * For updating a user via PUT /users/{userId}.
 * Backend reuses CreateUserRequest for PUT — all fields sent.
 */
export type UpdateUserRequest = CreateUserRequest;

export interface PaginatedUsersResponse {
  content: User[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== ORGANIZATIONS ====================

export interface Organization {
  organizationId: string;
  name: string;
  slug: string;
  description?: string;
  planType: PlanType;
  maxUsers?: number;
  maxTeams?: number;
  active: boolean;
  userCount: number;
  teamCount: number;
  roleCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateOrganizationRequest {
  name: string;
  description?: string;
  planType?: PlanType;
  maxUsers?: number;
  maxTeams?: number;
}

export interface PaginatedOrganizationsResponse {
  content: Organization[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== TEAMS ====================

export interface Team {
  teamId: string;
  name: string;
  description?: string;
  organizationId: string;
  parentTeamId?: string;
  teamType?: string;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateTeamRequest {
  name: string;
  description?: string;
  organizationId: string;
  parentTeamId?: string;
  teamType?: string;
}

export interface PaginatedTeamsResponse {
  content: Team[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== MEMBERSHIPS ====================

export interface Membership {
  id: string;
  membershipId?: string;
  userId: string;
  organizationId: string;
  organizationName?: string;
  teamId?: string;
  teamName?: string;
  roleId?: string;
  roleName?: string;
  status: string;
  ownerType: string;
  createdAt: string;
  updatedAt: string;
  // ── Enriched user identity fields (populated by backend join / projection) ──
  // These are optional because older endpoints may not return them.
  userFullName?: string;
  userEmail?: string;
  userAvatarUrl?: string;
}

export interface CreateMembershipRequest {
  userId: string;
  organizationId: string;
  teamId?: string;
  roleId?: string;
  status?: string;
  ownerType?: string;
  ownerId?: string;
}

export interface UpdateMembershipRoleRequest {
  roleId: string;
}

export interface PaginatedMembershipsResponse {
  content: Membership[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== INVITATIONS ====================

export interface Invitation {
  invitationId: string;
  email: string;
  organizationId: string;
  organizationName?: string;
  roleId?: string;
  roleName?: string;
  roleDisplayName?: string;
  teamId?: string;
  teamName?: string;
  status: string;
  expiresAt: string;
  createdAt: string;
  invitedBy?: string;
}

export interface SendInvitationRequest {
  email: string;
  organizationId: string;
  roleId?: string;
  teamId?: string;
}

export interface InvitationValidationResponse {
  email: string;
  organizationName: string;
  roleName: string;
  roleDisplayName: string;
  teamName?: string;
  requiresRegistration: boolean;
  expiresAt: string;
}

export interface AcceptInvitationRequest {
  token: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  password?: string;
}

export interface PaginatedInvitationsResponse {
  content: Invitation[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

// ==================== USER SEARCH (for membership dialog) ====================

/**
 * Lightweight user result from GET /users/search?query=...
 * Used in the user-search combobox in membership/invite dialogs.
 */
export interface UserSearchResult {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
}