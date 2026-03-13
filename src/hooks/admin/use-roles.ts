
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  CreateRoleRequest,
  AssignPermissionsRequest,
} from "@/types/admin.types";
import { toast } from "sonner";
import { adminService } from "@/services/admin.service";

// ==================== QUERY KEYS ====================

export const roleKeys = {
  all: ["roles"] as const,
  lists: () => [...roleKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) => [...roleKeys.lists(), filters] as const,
  detail: (id: string) => [...roleKeys.all, "detail", id] as const,
  permissions: (id: string) => [...roleKeys.all, "permissions", id] as const,
};

// ==================== QUERIES ====================

export function useRoles(params: {
  organizationId?: string;
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: roleKeys.list(params),
    queryFn: () => adminService.getRoles(params),
  });
}

export function useRole(roleId: string) {
  return useQuery({
    queryKey: roleKeys.detail(roleId),
    queryFn: () => adminService.getRoleById(roleId),
    enabled: !!roleId,
  });
}

export function useRolePermissions(roleId: string) {
  return useQuery({
    queryKey: roleKeys.permissions(roleId),
    queryFn: () => adminService.getRolePermissions(roleId),
    enabled: !!roleId,
  });
}

// ==================== MUTATIONS ====================

export function useCreateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateRoleRequest) => adminService.createRole(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all });
      toast.success("Role created successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to create role"));
    },
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      roleId,
      payload,
    }: {
      roleId: string;
      payload: CreateRoleRequest;
    }) => adminService.updateRole(roleId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all });
      queryClient.invalidateQueries({
        queryKey: roleKeys.detail(variables.roleId),
      });
      toast.success("Role updated successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to update role"));
    },
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (roleId: string) => adminService.deleteRole(roleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all });
      toast.success("Role deleted successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to delete role"));
    },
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
        queryKey: roleKeys.permissions(variables.roleId),
      });
      queryClient.invalidateQueries({
        queryKey: roleKeys.detail(variables.roleId),
      });
      toast.success("Permissions assigned successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to assign permissions"));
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
        queryKey: roleKeys.permissions(variables.roleId),
      });
      queryClient.invalidateQueries({
        queryKey: roleKeys.detail(variables.roleId),
      });
      toast.success("Permissions removed successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to remove permissions"));
    },
  });
}
interface ApiError {
  response?: { data?: { message?: string } };
}

function getErrorMessage(error: unknown, fallback: string): string {
  return (error as ApiError)?.response?.data?.message || fallback;
}