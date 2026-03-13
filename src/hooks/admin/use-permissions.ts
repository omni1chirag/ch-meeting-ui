import { adminService } from "@/services/admin.service";
import { AssignPermissionsRequest, CreatePermissionRequest } from "@/types/admin.types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// ==================== QUERY KEYS ====================

export const permissionKeys = {
  all: ["permissions"] as const,
  lists: () => [...permissionKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) =>
    [...permissionKeys.lists(), filters] as const,
  grouped: (filters: Record<string, unknown>) =>
    [...permissionKeys.all, "grouped", filters] as const,
  detail: (id: string) => [...permissionKeys.all, "detail", id] as const,
};

// ==================== QUERIES ====================

/**
 * Simple list — for dropdowns, multi-selects
 */
export function usePermissions(category?: string) {
  return useQuery({
    queryKey: permissionKeys.list({ category }),
    queryFn: () => adminService.getPermissions(category),
  });
}

/**
 * Paginated list — for table view
 */
export function usePermissionsPaginated(params: {
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
  category?: string;
}) {
  return useQuery({
    queryKey: permissionKeys.list(params),
    queryFn: () => adminService.getPermissionsPaginated(params),
  });
}

/**
 * Grouped accordion catalog
 */
export function usePermissionsGrouped(params?: {
  search?: string;
  groupPage?: number;
  groupSize?: number;
}) {
  return useQuery({
    queryKey: permissionKeys.grouped(params || {}),
    queryFn: () => adminService.getPermissionsGrouped(params),
  });
}

/**
 * Single permission detail
 */
export function usePermission(permissionId: string) {
  return useQuery({
    queryKey: permissionKeys.detail(permissionId),
    queryFn: () => adminService.getPermissionById(permissionId),
    enabled: !!permissionId,
  });
}

// ==================== MUTATIONS ====================

export function useCreatePermission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePermissionRequest) =>
      adminService.createPermission(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: permissionKeys.all });
      toast.success("Permission created successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to create permission"));
    },
  });
}

export function useUpdatePermission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      permissionId,
      payload,
    }: {
      permissionId: string;
      payload: CreatePermissionRequest;
    }) => adminService.updatePermission(permissionId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: permissionKeys.all });
      queryClient.invalidateQueries({
        queryKey: permissionKeys.detail(variables.permissionId),
      });
      toast.success("Permission updated successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to update permission"));
    },
  });
}

export function useDeletePermission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (permissionId: string) =>
      adminService.deletePermission(permissionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: permissionKeys.all });
      toast.success("Permission deleted successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to delete permission"));
    },
  });
}

interface ApiError {
  response?: { data?: { message?: string } };
}

function getErrorMessage(error: unknown, fallback: string): string {
  return (error as ApiError)?.response?.data?.message || fallback;
}

export function useRolePermissions(roleId: string) {
  return useQuery({
    queryKey: ["role-permissions", roleId],
    queryFn: () => adminService.getRolePermissions(roleId),
    enabled: !!roleId,
  });
}

export function useAssignRolePermissions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      roleId,
      payload,
    }: {
      roleId: string;
      payload: AssignPermissionsRequest;
    }) => adminService.assignRolePermissions(roleId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["role-permissions", variables.roleId],
      });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      toast.success("Permissions assigned successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to assign permissions");
    },
  });
}

export function useRemoveRolePermissions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      roleId,
      permissionIds,
    }: {
      roleId: string;
      permissionIds: string[];
    }) => adminService.removeRolePermissions(roleId, permissionIds),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["role-permissions", variables.roleId],
      });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      toast.success("Permissions removed successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to remove permissions");
    },
  });
}