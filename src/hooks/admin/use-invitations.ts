

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SendInvitationRequest } from "@/types/admin.types";
import { toast } from "sonner";
import { adminService } from "@/services/admin.service";

// ==================== QUERY KEYS ====================

export const invitationKeys = {
  all: ["invitations"] as const,
  lists: () => [...invitationKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) => [...invitationKeys.lists(), filters] as const,
};

// ==================== QUERIES ====================

/**
 * NOTE: The backend has no GET list endpoint for invitations yet.
 * adminService.getInvitations returns an empty envelope stub until you add it.
 */
export function useInvitations(params?: {
  organizationId?: string;
  status?: string;
  page?: number;
  size?: number;
}) {
  return useQuery({
    queryKey: invitationKeys.list(params || {}),
    queryFn: () => adminService.getInvitations(params),
  });
}

// ==================== MUTATIONS ====================

export function useSendInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SendInvitationRequest) =>
      adminService.sendInvitation(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: invitationKeys.all });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success(`Invitation sent to ${variables.email}`);
    },
    onError: (error: unknown) => toast.error(getErrorMessage(error, "Failed to send invitation")),
  });
}

export function useRevokeInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) => adminService.revokeInvitation(invitationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invitationKeys.all });
      toast.success("Invitation revoked");
    },
    onError: (error: unknown) => toast.error(getErrorMessage(error, "Failed to revoke invitation")),
  });
}

// ==================== HELPERS ====================

interface ApiError {
  response?: { data?: { message?: string } };
}
function getErrorMessage(error: unknown, fallback: string): string {
  return (error as ApiError)?.response?.data?.message || fallback;
}