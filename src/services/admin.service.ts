import { apiClient } from "@/lib/api-client";
import type {
  AssignPermissionsRequest,
  CreateMembershipRequest,
  CreateOrganizationRequest,
  CreateOverrideRequest,
  CreatePermissionRequest,
  CreateRoleRequest,
  CreateTeamRequest,
  CreateUserRequest,
  Membership,
  Organization,
  PaginatedInvitationsResponse,
  PaginatedMembershipsResponse,
  PaginatedOrganizationsResponse,
  PaginatedPermissionsResponse,
  PaginatedRolesResponse,
  PaginatedTeamsResponse,
  PaginatedUsersResponse,
  Permission,
  PermissionGroupResponse,
  Role,
  RolePermissionDetail,
  SendInvitationRequest,
  Team,
  UpdateMembershipRoleRequest,
  UpdateUserRequest,
  UserDetail,
  UserOverride,
  UserSearchResult,
} from "@/types/admin.types";

export const adminService = {
  // =========================================================================
  // PERMISSIONS
  // =========================================================================

  getPermissions: async (category?: string): Promise<Permission[]> => {
    const url = category
      ? `/admin/permissions?category=${category}`
      : "/admin/permissions";
    const response = await apiClient.get<Permission[]>(url);
    return response.data;
  },

  getPermissionsPaginated: async (params: {
    page?: number;
    size?: number;
    sort?: string;
    search?: string;
    category?: string;
  }): Promise<PaginatedPermissionsResponse> => {
    const queryParams = new URLSearchParams();
    if (params.page !== undefined)
      queryParams.set("page", params.page.toString());
    if (params.size !== undefined)
      queryParams.set("size", params.size.toString());
    if (params.sort) queryParams.set("sort", params.sort);
    if (params.search) queryParams.set("search", params.search);
    if (params.category) queryParams.set("category", params.category);
    const response = await apiClient.get<PaginatedPermissionsResponse>(
      `/admin/permissions/paginated?${queryParams}`,
    );
    return response.data;
  },

  getPermissionsGrouped: async (params?: {
    search?: string;
    groupPage?: number;
    groupSize?: number;
  }): Promise<PermissionGroupResponse> => {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.set("search", params.search);
    if (params?.groupPage !== undefined)
      queryParams.set("groupPage", params.groupPage.toString());
    if (params?.groupSize !== undefined)
      queryParams.set("groupSize", params.groupSize.toString());
    const response = await apiClient.get<PermissionGroupResponse>(
      `/admin/permissions/grouped?${queryParams}`,
    );
    return response.data;
  },

  getPermissionById: async (permissionId: string) => {
    return apiClient.get<Permission>(`/admin/permissions/${permissionId}`);
  },

  createPermission: async (payload: CreatePermissionRequest) => {
    return apiClient.post<Permission>("/admin/permissions", payload);
  },

  updatePermission: async (
    permissionId: string,
    payload: CreatePermissionRequest,
  ) => {
    return apiClient.put<Permission>(
      `/admin/permissions/${permissionId}`,
      payload,
    );
  },

  deletePermission: async (permissionId: string) => {
    return apiClient.delete(`/admin/permissions/${permissionId}`);
  },

  // =========================================================================
  // ROLES
  // =========================================================================

  getRoles: async (params: {
    organizationId?: string;
    page?: number;
    size?: number;
    sort?: string;
    search?: string;
  }): Promise<PaginatedRolesResponse> => {
    const queryParams = new URLSearchParams();
    if (params.organizationId)
      queryParams.set("organizationId", params.organizationId);
    if (params.page !== undefined)
      queryParams.set("page", params.page.toString());
    if (params.size !== undefined)
      queryParams.set("size", params.size.toString());
    if (params.sort) queryParams.set("sort", params.sort);
    if (params.search) queryParams.set("search", params.search);
    const response = await apiClient.get<PaginatedRolesResponse>(
      `/admin/roles?${queryParams}`,
    );
    return response.data;
  },

  getRoleById: async (roleId: string) => {
    return apiClient.get<Role>(`/admin/roles/${roleId}`);
  },

  createRole: async (payload: CreateRoleRequest) => {
    return apiClient.post<Role>("/admin/roles", payload);
  },

  updateRole: async (roleId: string, payload: CreateRoleRequest) => {
    return apiClient.put<Role>(`/admin/roles/${roleId}`, payload);
  },

  deleteRole: async (roleId: string) => {
    return apiClient.delete(`/admin/roles/${roleId}`);
  },

  getRolePermissions: async (
    roleId: string,
  ): Promise<RolePermissionDetail[]> => {
    const response = await apiClient.get<RolePermissionDetail[]>(
      `/admin/roles/${roleId}/permissions`,
    );
    return response.data;
  },

  assignRolePermissions: async (
    roleId: string,
    payload: AssignPermissionsRequest,
  ) => {
    return apiClient.post<RolePermissionDetail[]>(
      `/admin/roles/${roleId}/permissions`,
      payload,
    );
  },

  removeRolePermissions: async (roleId: string, permissionIds: string[]) => {
    return apiClient.delete(`/admin/roles/${roleId}/permissions`, {
      data: permissionIds,
    });
  },

  // =========================================================================
  // USERS
  // =========================================================================

  /**
   * GET /admin/users — paginated, supports organizationId filter via membership subquery.
   *
   */
  getUsers: async (params: {
    organizationId?: string;
    page?: number;
    size?: number;
    sort?: string;
    search?: string;
    department?: string;
  }): Promise<PaginatedUsersResponse> => {
    const queryParams = new URLSearchParams();
    if (params.organizationId)
      queryParams.set("organizationId", params.organizationId);
    if (params.page !== undefined)
      queryParams.set("page", params.page.toString());
    if (params.size !== undefined)
      queryParams.set("size", params.size.toString());
    if (params.sort) queryParams.set("sort", params.sort);
    if (params.search) queryParams.set("search", params.search);
    if (params.department) queryParams.set("department", params.department);
    const response = await apiClient.get<PaginatedUsersResponse>(
      `/admin/users?${queryParams}`,
    );
    return response.data;
  },

  /**
   * GET /admin/users/{userId}
   *
   */
  getUserById: async (userId: string) => {
    return apiClient.get<UserDetail>(`/admin/users/${userId}`);
  },

  /**
   * GET /admin/users/{userId}/overrides
   *
   */
  getUserOverrides: async (userId: string) => {
    return apiClient.get<UserOverride[]>(`/admin/users/${userId}/overrides`);
  },

  /**
   * POST /admin/users/{userId}/overrides
   *
   */
  addUserOverride: async (userId: string, payload: CreateOverrideRequest) => {
    return apiClient.post<UserOverride>(
      `/admin/users/${userId}/overrides`,
      payload,
    );
  },

  /**
   * DELETE /admin/users/{userId}/overrides/{overrideId}
   *
   */
  revokeUserOverride: async (userId: string, overrideId: string) => {
    return apiClient.delete(`/admin/users/${userId}/overrides/${overrideId}`);
  },

  /**
   * GET /admin/users/{userId}/effective-permissions
   *
   */
  getEffectivePermissions: async (userId: string) => {
    return apiClient.get<string[]>(
      `/admin/users/${userId}/effective-permissions`,
    );
  },

  /**
   * POST /users — create user with optional org context (atomic user + membership).
   * Uses /users (UserController) — this is the correct endpoint per backend.
   */
  createUser: async (payload: CreateUserRequest) => {
    return apiClient.post(`/users`, payload);
  },

  /**
   * PUT /users/{userId} — full user update.
   *
   */
  updateUser: async (userId: string, payload: UpdateUserRequest) => {
    return apiClient.put(`/users/${userId}`, payload);
  },

  /**
   * DELETE /users/{userId} — soft-delete via status=false.
   * Backend has no DELETE endpoint; use status patch instead.
   */
  deleteUser: async (userId: string) => {
    return apiClient.patch(`/users/${userId}/status`, { active: false });
  },

  /**
   * PATCH /users/{userId}/status — toggle active/inactive.
   */
  setUserStatus: async (userId: string, active: boolean) => {
    return apiClient.patch(`/users/${userId}/status`, { active });
  },

  /**
   * PATCH /users/{userId}/role — assign system-level role.
   */
  assignUserSystemRole: async (userId: string, roleId: string) => {
    return apiClient.patch(`/users/${userId}/role`, { roleId });
  },

  /**
   * PATCH /users/{userId}/membership-role — assign org-scoped membership role.
   */
  assignUserMembershipRole: async (
    userId: string,
    membershipId: string,
    roleId: string,
  ) => {
    return apiClient.patch(`/users/${userId}/membership-role`, {
      membershipId,
      roleId,
    });
  },

  // =========================================================================
  // ORGANIZATIONS
  // =========================================================================

  getOrganizations: async (params?: {
    page?: number;
    size?: number;
    sort?: string;
    search?: string;
    planType?: string;
  }): Promise<PaginatedOrganizationsResponse> => {
    const queryParams = new URLSearchParams();
    if (params?.page !== undefined)
      queryParams.set("page", params.page.toString());
    if (params?.size !== undefined)
      queryParams.set("size", params.size.toString());
    if (params?.sort) queryParams.set("sort", params.sort);
    if (params?.search) queryParams.set("search", params.search);
    if (params?.planType) queryParams.set("planType", params.planType);
    const response = await apiClient.get<PaginatedOrganizationsResponse>(
      `/admin/organizations?${queryParams}`,
    );
    return response.data;
  },

  getOrganizationById: async (
    organizationId: string,
  ): Promise<Organization> => {
    const response = await apiClient.get<Organization>(
      `/admin/organizations/${organizationId}`,
    );
    return response.data;
  },

  createOrganization: async (payload: CreateOrganizationRequest) => {
    return apiClient.post<Organization>("/admin/organizations", payload);
  },

  updateOrganization: async (
    organizationId: string,
    payload: CreateOrganizationRequest,
  ) => {
    return apiClient.put<Organization>(
      `/admin/organizations/${organizationId}`,
      payload,
    );
  },

  deleteOrganization: async (organizationId: string) => {
    return apiClient.delete(`/admin/organizations/${organizationId}`);
  },

  // =========================================================================
  // TEAMS
  // =========================================================================

  getTeams: async (params?: {
    organizationId?: string;
    page?: number;
    size?: number;
    search?: string;
    teamType?: string;
    sort?: string;
  }): Promise<PaginatedTeamsResponse> => {
    const queryParams = new URLSearchParams();
    if (params?.organizationId)
      queryParams.set("organizationId", params.organizationId);
    if (params?.page !== undefined)
      queryParams.set("page", params.page.toString());
    if (params?.size !== undefined)
      queryParams.set("size", params.size.toString());
    if (params?.search) queryParams.set("search", params.search);
    if (params?.teamType) queryParams.set("teamType", params.teamType);
    if (params?.sort) queryParams.set("sort", params.sort);
    const response = await apiClient.get<PaginatedTeamsResponse>(
      `/admin/teams/paginated?${queryParams.toString()}`,
    );
    return response.data;
  },

  /**
   * GET /admin/teams?organizationId=... — non-paginated list for dropdowns.
   * Backend returns Team[] (plain array) for this endpoint.
   */
  getTeamsList: async (organizationId?: string): Promise<Team[]> => {
    const queryParams = new URLSearchParams();
    if (organizationId) queryParams.set("organizationId", organizationId);
    const response = await apiClient.get<Team[]>(
      `/admin/teams?${queryParams.toString()}`,
    );
    return response.data;
  },

  getTeamById: async (teamId: string) => {
    return apiClient.get<Team>(`/admin/teams/${teamId}`);
  },

  createTeam: async (payload: CreateTeamRequest) => {
    return apiClient.post<Team>("/admin/teams", payload);
  },

  updateTeam: async (teamId: string, payload: CreateTeamRequest) => {
    return apiClient.put<Team>(`/admin/teams/${teamId}`, payload);
  },

  deleteTeam: async (teamId: string) => {
    return apiClient.delete(`/admin/teams/${teamId}`);
  },

  // =========================================================================
  // MEMBERSHIPS
  // =========================================================================

  /**
   * GET /v1/memberships — list by org/user/team.
   * Backend returns plain Membership[], wrapped here as paginated envelope
   * so existing hooks (useMemberships) continue to work unchanged.
   */
  getMemberships: async (params?: {
    organizationId?: string;
    userId?: string;
    teamId?: string;
    status?: string;
    page?: number;
    size?: number;
    actorId?: string | null;
  }): Promise<PaginatedMembershipsResponse> => {
    const queryParams = new URLSearchParams();
    if (params?.organizationId)
      queryParams.set("organizationId", params.organizationId);
    if (params?.userId) queryParams.set("userId", params.userId);
    if (params?.teamId) queryParams.set("teamId", params.teamId);
    if (params?.status) queryParams.set("status", params.status);
    if (params?.page !== undefined)
      queryParams.set("page", params.page.toString());
    if (params?.size !== undefined)
      queryParams.set("size", params.size.toString());

    const response = await apiClient.get<Membership[]>(
      `/v1/memberships?${queryParams}`,
      { headers: membershipActorHeaders(params?.actorId) },
    );
    const items = response.data ?? [];
    return {
      content: items,
      pageNumber: 0,
      pageSize: items.length,
      totalElements: items.length,
      totalPages: 1,
      lastPage: true,
    };
  },

  /**
   * GET /v1/memberships?userId=... — all memberships for a user.
   *
   */
  getUserMemberships: async (
    userId: string,
    actorId?: string | null,
  ): Promise<Membership[]> => {
    const response = await apiClient.get<Membership[]>(
      `/v1/memberships?userId=${userId}`,
      { headers: membershipActorHeaders(actorId) },
    );
    return response.data ?? [];
  },

  createMembership: async (
    payload: CreateMembershipRequest & { actorId?: string | null },
  ): Promise<Membership> => {
    const response = await apiClient.post<Membership>(
      "/v1/memberships",
      {
        userId: payload.userId,
        organizationId: payload.organizationId,
        teamId: payload.teamId || null,
        roleId: payload.roleId || null,
        status: payload.status ?? "ACTIVE",
        ownerType: payload.ownerType || "USER",
        ownerId: payload.userId,
      },
      { headers: membershipActorHeaders(payload.actorId) },
    );
    return response.data;
  },

  updateMembershipRole: async (
    membershipId: string,
    payload: UpdateMembershipRoleRequest & { actorId?: string | null },
  ): Promise<Membership> => {
    const response = await apiClient.patch<Membership>(
      `/v1/memberships/${membershipId}/role`,
      { roleId: payload.roleId },
      { headers: membershipActorHeaders(payload.actorId) },
    );
    return response.data;
  },

  updateMembershipStatus: async (
    membershipId: string,
    status: string,
    actorId?: string | null,
  ): Promise<Membership> => {
    const response = await apiClient.patch<Membership>(
      `/v1/memberships/${membershipId}/status`,
      { status },
      { headers: membershipActorHeaders(actorId) },
    );
    return response.data;
  },

  updateMembershipTeam: async (
    membershipId: string,
    teamId: string,
    actorId?: string | null,
  ): Promise<Membership> => {
    const response = await apiClient.patch<Membership>(
      `/v1/memberships/${membershipId}/team`,
      { teamId },
      { headers: membershipActorHeaders(actorId) },
    );
    return response.data;
  },

  deactivateMembership: async (
    membershipId: string,
    actorId?: string | null,
  ): Promise<Membership> => {
    const response = await apiClient.patch<Membership>(
      `/v1/memberships/${membershipId}/status`,
      { status: "INACTIVE" },
      { headers: membershipActorHeaders(actorId) },
    );
    return response.data;
  },

  deleteMembership: async (
    membershipId: string,
    actorId?: string | null,
  ): Promise<void> => {
    await apiClient.delete(`/v1/memberships/${membershipId}`, {
      headers: membershipActorHeaders(actorId),
    });
  },

  // =========================================================================
  // INVITATIONS
  // =========================================================================

  sendInvitation: async (
    payload: SendInvitationRequest,
  ): Promise<{
    email: string;
    organizationId: string;
    status: string;
    expiresAt: string;
  }> => {
    const response = await apiClient.post<{
      data: {
        email: string;
        organizationId: string;
        status: string;
        expiresAt: string;
      };
    }>("/v1/invitations", {
      email: payload.email,
      organizationId: payload.organizationId,
      roleId: payload.roleId || null,
      teamId: payload.teamId || null,
    });
    // Backend wraps in ResponseBody<SendInvitationResponse>
    return (
      response.data as unknown as {
        data: {
          email: string;
          organizationId: string;
          status: string;
          expiresAt: string;
        };
      }
    ).data;
  },

  /**
   * GET /users/search?query=... — lightweight user search for comboboxes.
   * Returns UserSearchResult[] (firstName, lastName, email, userId, avatarUrl).
   */
  searchUsers: async (query: string): Promise<UserSearchResult[]> => {
    const response = await apiClient.get<{ data: UserSearchResult[] }>(
      `/users/search?query=${encodeURIComponent(query)}`,
    );
    // Backend wraps in ResponseBody<List<UserSearchResponse>>
    return (
      (response.data as unknown as { data: UserSearchResult[] }).data ?? []
    );
  },

  revokeInvitation: async (invitationId: string): Promise<void> => {
    await apiClient.post(`/v1/invitations/${invitationId}/revoke`);
  },

  /**
   * NOTE: Backend InvitationController has no GET list endpoint yet.
   * Returns empty envelope until added.
   */
  getInvitations: async (_params?: {
    organizationId?: string;
    status?: string;
    page?: number;
    size?: number;
  }): Promise<PaginatedInvitationsResponse> => {
    return {
      content: [],
      pageNumber: 0,
      pageSize: 0,
      totalElements: 0,
      totalPages: 0,
      lastPage: true,
    };
  },
};

/**
 * Actor headers required by /v1/memberships endpoints.
 * Pass the current user's ID from useProfile().userId at the call site.
 * Falls back to a sentinel UUID only if no ID is available (should not happen in prod).
 */
function membershipActorHeaders(
  actorId?: string | null,
): Record<string, string> {
  const id = actorId ?? "00000000-0000-0000-0000-000000000001";
  return {
    "X-Actor-Id": id,
    "X-Subject-Id": id,
  };
}