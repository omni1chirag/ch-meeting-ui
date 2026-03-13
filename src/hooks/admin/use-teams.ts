import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateTeamRequest } from "@/types/admin.types";
import { toast } from "sonner";
import { adminService } from "@/services/admin.service";

// ==================== QUERY KEYS ====================

export const teamKeys = {
  all: ["teams"] as const,
  lists: () => [...teamKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) => [...teamKeys.lists(), filters] as const,
  simpleList: (orgId?: string) => [...teamKeys.all, "simple", orgId] as const,
  detail: (id: string) => [...teamKeys.all, "detail", id] as const,
};

// ==================== QUERIES ====================

/**
 * Paginated teams — for the /admin/teams table/card page
 */
export function useTeams(params?: {
  organizationId?: string;
  page?: number;
  size?: number;
  search?: string;
  sort?: string;
  teamType?: string;
}) {
  return useQuery({
    queryKey: teamKeys.list(params || {}),
    queryFn: () => adminService.getTeams(params),
  });
}

/**
 * Simple list (non-paginated) — for Select dropdowns in dialogs
 */
export function useTeamsList(organizationId?: string) {
  return useQuery({
    queryKey: teamKeys.simpleList(organizationId),
    queryFn: () => adminService.getTeamsList(organizationId),
  });
}

export function useTeam(teamId: string) {
  return useQuery({
    queryKey: teamKeys.detail(teamId),
    queryFn: async () => {
      const res = await adminService.getTeamById(teamId);
      return res.data;
    },
    enabled: !!teamId,
  });
}

// ==================== MUTATIONS ====================

export function useCreateTeam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTeamRequest) => adminService.createTeam(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.all });
      toast.success("Team created successfully");
    },
    onError: (error: unknown) => toast.error(getErrorMessage(error, "Failed to create team")),
  });
}

export function useUpdateTeam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ teamId, payload }: { teamId: string; payload: CreateTeamRequest }) =>
      adminService.updateTeam(teamId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: teamKeys.all });
      queryClient.invalidateQueries({ queryKey: teamKeys.detail(variables.teamId) });
      toast.success("Team updated successfully");
    },
    onError: (error: unknown) => toast.error(getErrorMessage(error, "Failed to update team")),
  });
}

export function useDeleteTeam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (teamId: string) => adminService.deleteTeam(teamId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.all });
      toast.success("Team deleted successfully");
    },
    onError: (error: unknown) => toast.error(getErrorMessage(error, "Failed to delete team")),
  });
}

// ==================== HELPERS ====================

interface ApiError {
  response?: { data?: { message?: string } };
}
function getErrorMessage(error: unknown, fallback: string): string {
  return (error as ApiError)?.response?.data?.message || fallback;
}