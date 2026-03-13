import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateOrganizationRequest } from "@/types/admin.types";
import { toast } from "sonner";
import { adminService } from "@/services/admin.service";

// ==================== QUERY KEYS ====================

export const organizationKeys = {
  all: ["organizations"] as const,
  lists: () => [...organizationKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) =>
    [...organizationKeys.lists(), filters] as const,
  detail: (id: string) => [...organizationKeys.all, "detail", id] as const,
};

// ==================== QUERIES ====================

export function useOrganizations(params?: {
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
  planType?: string;
}) {
  return useQuery({
    queryKey: organizationKeys.list(params || {}),
    queryFn: () => adminService.getOrganizations(params),
  });
}

export function useOrganization(organizationId: string) {
  return useQuery({
    queryKey: organizationKeys.detail(organizationId),
    queryFn: () => adminService.getOrganizationById(organizationId),
    enabled: !!organizationId,
  });
}

// ==================== MUTATIONS ====================

export function useCreateOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrganizationRequest) =>
      adminService.createOrganization(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: organizationKeys.all });
      toast.success("Organization created successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to create organization"));
    },
  });
}

export function useUpdateOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      organizationId,
      payload,
    }: {
      organizationId: string;
      payload: CreateOrganizationRequest;
    }) => adminService.updateOrganization(organizationId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: organizationKeys.all });
      queryClient.invalidateQueries({
        queryKey: organizationKeys.detail(variables.organizationId),
      });
      toast.success("Organization updated successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to update organization"));
    },
  });
}

export function useDeleteOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (organizationId: string) =>
      adminService.deleteOrganization(organizationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: organizationKeys.all });
      toast.success("Organization deleted successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to delete organization"));
    },
  });
}

interface ApiError {
  response?: { data?: { message?: string } };
}

function getErrorMessage(error: unknown, fallback: string): string {
  return (error as ApiError)?.response?.data?.message || fallback;
}