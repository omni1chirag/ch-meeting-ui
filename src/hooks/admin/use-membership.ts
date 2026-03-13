"use client";

import { useProfile } from "@/components/context/profile-provider";
import { adminService } from "@/services/admin.service";
import type { CreateMembershipRequest } from "@/types/admin.types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// ==================== QUERY KEYS ====================

export const membershipKeys = {
  all: ["memberships"] as const,
  lists: () => [...membershipKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) =>
    [...membershipKeys.lists(), filters] as const,
  byUser: (userId: string) => [...membershipKeys.all, "user", userId] as const,
};

// ==================== QUERIES ====================

/**
 * Paginated memberships — used for /admin/memberships page.
 * Automatically injects the current user's ID as the actor.
 */
export function useMemberships(params?: {
  organizationId?: string;
  teamId?: string;
  userId?: string;
  status?: string;
  page?: number;
  size?: number;
}) {
  const { userId: actorId } = useProfile();
  return useQuery({
    queryKey: membershipKeys.list(params || {}),
    queryFn: () => adminService.getMemberships({ ...params, actorId }),
    enabled: !!(params?.organizationId || params?.userId || params?.teamId),
  });
}

/**
 * All memberships for a single user — used in UserDetailSheet
 */
export function useUserMemberships(userId: string) {
  const { userId: actorId } = useProfile();
  return useQuery({
    queryKey: membershipKeys.byUser(userId),
    queryFn: () => adminService.getUserMemberships(userId, actorId),
    enabled: !!userId,
  });
}

// ==================== MUTATIONS ====================

export function useCreateMembership() {
  const queryClient = useQueryClient();
  const { userId: actorId } = useProfile();
  return useMutation({
    mutationFn: (payload: CreateMembershipRequest) =>
      adminService.createMembership({ ...payload, actorId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: membershipKeys.all });
      toast.success("Membership created");
    },
    onError: (error: unknown) =>
      toast.error(getErrorMessage(error, "Failed to create membership")),
  });
}

export function useUpdateMembershipRole() {
  const queryClient = useQueryClient();
  const { userId: actorId } = useProfile();
  return useMutation({
    mutationFn: ({
      membershipId,
      roleId,
    }: {
      membershipId: string;
      roleId: string;
    }) => adminService.updateMembershipRole(membershipId, { roleId, actorId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: membershipKeys.all });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("Role updated");
    },
    onError: (error: unknown) =>
      toast.error(getErrorMessage(error, "Failed to update role")),
  });
}

export function useUpdateMembershipStatus() {
  const queryClient = useQueryClient();
  const { userId: actorId } = useProfile();
  return useMutation({
    mutationFn: ({
      membershipId,
      status,
    }: {
      membershipId: string;
      status: string;
    }) => adminService.updateMembershipStatus(membershipId, status, actorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: membershipKeys.all });
      toast.success("Membership status updated");
    },
    onError: (error: unknown) =>
      toast.error(getErrorMessage(error, "Failed to update status")),
  });
}

export function useUpdateMembershipTeam() {
  const queryClient = useQueryClient();
  const { userId: actorId } = useProfile();
  return useMutation({
    mutationFn: ({
      membershipId,
      teamId,
    }: {
      membershipId: string;
      teamId: string;
    }) => adminService.updateMembershipTeam(membershipId, teamId, actorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: membershipKeys.all });
      toast.success("Team assignment updated");
    },
    onError: (error: unknown) =>
      toast.error(getErrorMessage(error, "Failed to update team")),
  });
}

export function useDeactivateMembership() {
  const queryClient = useQueryClient();
  const { userId: actorId } = useProfile();
  return useMutation({
    mutationFn: (membershipId: string) =>
      adminService.deactivateMembership(membershipId, actorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: membershipKeys.all });
      toast.success("Membership deactivated");
    },
    onError: (error: unknown) =>
      toast.error(getErrorMessage(error, "Failed to deactivate membership")),
  });
}

export function useDeleteMembership() {
  const queryClient = useQueryClient();
  const { userId: actorId } = useProfile();
  return useMutation({
    mutationFn: (membershipId: string) =>
      adminService.deleteMembership(membershipId, actorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: membershipKeys.all });
      toast.success("Membership removed");
    },
    onError: (error: unknown) =>
      toast.error(getErrorMessage(error, "Failed to remove membership")),
  });
}

// ==================== HELPERS ====================

interface ApiError {
  response?: { data?: { message?: string } };
}
function getErrorMessage(error: unknown, fallback: string): string {
  return (error as ApiError)?.response?.data?.message || fallback;
}
