import { apiClient } from "@/lib/api-client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface TeamType {
  teamTypeId: string;
  organizationId: string | null;
  typeKey: string;
  displayName: string;
  description?: string;
  isSystem: boolean;
  active: boolean;
  createdAt: string;
}

interface CreateTeamTypeRequest {
  typeKey: string;
  displayName: string;
  description?: string;
}

const teamTypeKeys = {
  all: ["team-types"] as const,
  list: (orgId: string) => [...teamTypeKeys.all, orgId] as const,
};

async function getTeamTypes(orgId: string): Promise<TeamType[]> {
  const res = await apiClient.get<TeamType[] | { data: TeamType[] }>(
    `/admin/org/${orgId}/team-types`,
  );
  const body = res.data;
  // Backend may return a plain array OR a ResponseBody<List<TeamType>> envelope.
  // Handle both so a shape mismatch never silently yields undefined.
  if (Array.isArray(body)) return body;
  if (body && Array.isArray((body as { data: TeamType[] }).data)) {
    return (body as { data: TeamType[] }).data;
  }
  return [];
}

async function createTeamType(
  orgId: string,
  payload: CreateTeamTypeRequest,
): Promise<TeamType> {
  const res = await apiClient.post<{ data: TeamType }>(
    `/admin/org/${orgId}/team-types`,
    payload,
  );
  return res.data.data;
}

async function deleteTeamType(orgId: string, teamTypeId: string): Promise<void> {
  await apiClient.delete(`/admin/org/${orgId}/team-types/${teamTypeId}`);
}

// ─── Hooks ───────────────────────────────────────────────────────────────────

export function useTeamTypes(orgId?: string) {
  return useQuery({
    queryKey: teamTypeKeys.list(orgId ?? ""),
    queryFn: () => getTeamTypes(orgId!),
    enabled: !!orgId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateTeamType(orgId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTeamTypeRequest) =>
      createTeamType(orgId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamTypeKeys.list(orgId) });
    },
  });
}

export function useDeleteTeamType(orgId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (teamTypeId: string) => deleteTeamType(orgId, teamTypeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamTypeKeys.list(orgId) });
    },
  });
}