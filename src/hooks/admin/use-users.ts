"use client";

import { adminService } from "@/services/admin.service";
import type {
  AdminUserDetail,
  CreateOverrideRequest,
  CreateUserRequest,
  UpdateUserRequest,
  UserOverride
} from "@/types/admin.types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";


export type { AdminUserDetail, UserOverride };

export interface AdminUser {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
  department?: string;
  roleName?: string;
  active: boolean;
  overrideCount: number;
}

export interface EffectivePermission {
  permissionKey: string;
  description?: string;
  source: string;
  effect: "ALLOW" | "DENY";
}

// ==================== QUERY KEYS ====================

export const userKeys = {
  all: ["admin-users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) => [...userKeys.lists(), filters] as const,
  detail: (id: string) => [...userKeys.all, "detail", id] as const,
  overrides: (id: string) => [...userKeys.all, "overrides", id] as const,
  effectivePermissions: (id: string) => [...userKeys.all, "effective-permissions", id] as const,
};

// ==================== QUERIES ====================

export function useAdminUsers(params: {
  organizationId?: string;
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
  department?: string;
} = {}) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => adminService.getUsers(params),
  });
}

export function useAdminUserDetail(userId: string | null) {
  return useQuery({
    queryKey: userKeys.detail(userId!),
    queryFn: () => adminService.getUserById(userId!),
    enabled: !!userId,
    select: (res) => res.data,
  });
}

export function useUserOverrides(userId: string | null) {
  return useQuery({
    queryKey: userKeys.overrides(userId!),
    queryFn: () => adminService.getUserOverrides(userId!),
    enabled: !!userId,
    select: (res) => res.data,
  });
}

export function useUserEffectivePermissions(userId: string | null) {
  return useQuery({
    queryKey: userKeys.effectivePermissions(userId!),
    queryFn: () => adminService.getEffectivePermissions(userId!),
    enabled: !!userId,
    select: (res) => res.data,
  });
}

// ==================== MUTATIONS ====================

export function useAddUserOverride() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: CreateOverrideRequest }) =>
      adminService.addUserOverride(userId, data),
    onSuccess: (_, { userId }) => {
      qc.invalidateQueries({ queryKey: userKeys.overrides(userId) });
      qc.invalidateQueries({ queryKey: userKeys.detail(userId) });
      qc.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useRevokeUserOverride() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, overrideId }: { userId: string; overrideId: string }) =>
      adminService.revokeUserOverride(userId, overrideId),
    onSuccess: (_, { userId }) => {
      qc.invalidateQueries({ queryKey: userKeys.overrides(userId) });
      qc.invalidateQueries({ queryKey: userKeys.detail(userId) });
      qc.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateUserRequest) => adminService.createUser(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, payload }: { userId: string; payload: UpdateUserRequest }) =>
      adminService.updateUser(userId, payload),
    onSuccess: (_, { userId }) => {
      qc.invalidateQueries({ queryKey: userKeys.detail(userId) });
      qc.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useSetUserStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, active }: { userId: string; active: boolean }) =>
      adminService.setUserStatus(userId, active),
    onSuccess: (_, { userId }) => {
      qc.invalidateQueries({ queryKey: userKeys.detail(userId) });
      qc.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => adminService.deleteUser(userId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}