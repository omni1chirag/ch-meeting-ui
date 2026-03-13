"use client";

import { apiClient } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface MembershipContext {
  /** "ORG" = org-level context, "TEAM" = team context */
  type: "ORG" | "TEAM";
  orgId: string;
  orgName: string;
  teamId: string | null;
  teamName: string | null;
  teamType: string | null;
  roleName: string;
  roleDisplayName: string;
  /** true = this is the currently active JWT context */
  active: boolean;
}

interface SwitchContextRequest {
  orgId: string;
  teamId?: string | null;
}

interface SwitchContextResponse {
  orgId: string;
  orgName: string;
  orgRoleName: string;
  teamId: string | null;
  teamName: string | null;
  teamType: string | null;
  contextType: "ORG" | "TEAM";
}

export interface ProfileContextValue {
  // ── Identity ───────────────────────────────────────────────────────────────
  userId: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  fullName: string | null;
  avatarUrl: string | null;

  // ── Active JWT context (from the active membership) ───────────────────────
  orgId: string | null;
  orgName: string | null;
  teamId: string | null;
  teamName: string | null;
  orgRoleName: string | null;
  teamType: string | null;
  activeContextType: "ORG" | "TEAM" | null;

  // ── Derived flags ──────────────────────────────────────────────────────────
  isSuperAdmin: boolean;
  isOrgAdmin: boolean;

  // ── All switchable memberships ─────────────────────────────────────────────
  memberships: MembershipContext[];
  membershipsLoading: boolean;

  // ── Actions ────────────────────────────────────────────────────────────────
  switchContext: (orgId: string, teamId?: string | null) => Promise<void>;
  isSwitching: boolean;
  refetchMemberships: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

// ─────────────────────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────────────────────

interface ProfileProviderProps {
  children: React.ReactNode;
  /**
   * Static user profile pre-fetched on the server (from UserProvider / layout).
   * Accepts the real UserProfile shape — organizationId may be null (super admin / guest).
   * avatar matches UserProfile.avatar (not avatarUrl).
   */
  initialProfile?: {
    userId?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    /** UserProfile uses `avatar`, not `avatarUrl` */
    avatar?: string;
    avatarUrl?: string;
    roleName?: string;
    /** Explicitly null for super admin / guest users */
    organizationId?: string | null;
    teamId?: string | null;
  } | null;
}

export function ProfileProvider({
  children,
  initialProfile,
}: ProfileProviderProps) {
  const queryClient = useQueryClient();

  // ── Memberships state ──────────────────────────────────────────────────────
  const [memberships, setMemberships] = useState<MembershipContext[]>([]);
  const [membershipsLoading, setMembershipsLoading] = useState(true);
  const [isSwitching, setIsSwitching] = useState(false);

  // ── Derived active context ─────────────────────────────────────────────────
  const activeMembership = useMemo(
    () => memberships.find((m) => m.active) ?? null,
    [memberships],
  );

  // ── Fetch all contexts from the backend ───────────────────────────────────
  const fetchMemberships = useCallback(async () => {
    try {
      const res = await apiClient.get<
        { data: MembershipContext[] } | MembershipContext[]
      >("/auth/me/memberships");
      // backend may wrap in ResponseBody<T> or return array directly
      const raw = res.data;
      const list: MembershipContext[] = Array.isArray(raw)
        ? raw
        : ((raw as { data: MembershipContext[] }).data ?? []);
      setMemberships(list);
    } catch {
      // Not fatal — user still gets static profile. Could be pre-phase-3 JWT.
      setMemberships([]);
    } finally {
      setMembershipsLoading(false);
    }
  }, []);

  const hasFetched = useRef(false);
  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    fetchMemberships();
  }, [fetchMemberships]);

  // ── Switch context ─────────────────────────────────────────────────────────
  const switchContext = useCallback(
    async (orgId: string, teamId?: string | null) => {
      setIsSwitching(true);
      try {
        const body: SwitchContextRequest = { orgId, teamId: teamId ?? null };
        await apiClient.post<SwitchContextResponse>(
          "/auth/switch-context",
          body,
        );
        queryClient.clear();
        window.location.reload();
      } catch (err) {
        setIsSwitching(false);
        throw err; // let the caller show a toast
      }
    },
    [queryClient],
  );

  const refetchMemberships = useCallback(async () => {
    setMembershipsLoading(true);
    await fetchMemberships();
  }, [fetchMemberships]);

  // ── Derived values ─────────────────────────────────────────────────────────
  const roleName =
    activeMembership?.roleName ?? initialProfile?.roleName ?? null;

  const isSuperAdmin = useMemo(
    () =>
      roleName?.toUpperCase() === "SUPER_ADMIN" ||
      roleName?.toUpperCase() === "SUPERADMIN",
    [roleName],
  );

  const isOrgAdmin = useMemo(
    () =>
      isSuperAdmin ||
      roleName?.toUpperCase() === "ORG_ADMIN" ||
      roleName?.toUpperCase() === "ORGADMIN",
    [isSuperAdmin, roleName],
  );

  const firstName = initialProfile?.firstName ?? null;
  const lastName = initialProfile?.lastName ?? null;
  const fullName =
    firstName && lastName
      ? `${firstName} ${lastName}`.trim()
      : (firstName ?? lastName ?? null);

  const value: ProfileContextValue = {
    // Identity
    userId: initialProfile?.userId ?? null,
    email: initialProfile?.email ?? null,
    firstName,
    lastName,
    fullName,
    avatarUrl: initialProfile?.avatarUrl ?? initialProfile?.avatar ?? null,

    // Active context — prefer live memberships data, fall back to initialProfile
    orgId: activeMembership?.orgId ?? initialProfile?.organizationId ?? null,
    orgName: activeMembership?.orgName ?? null,
    teamId: activeMembership?.teamId ?? null,
    teamName: activeMembership?.teamName ?? null,
    orgRoleName: roleName,
    teamType: activeMembership?.teamType ?? null,
    activeContextType: activeMembership?.type ?? null,

    isSuperAdmin,
    isOrgAdmin,

    memberships,
    membershipsLoading,

    switchContext,
    isSwitching,
    refetchMemberships,
  };

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error("useProfile must be used inside <ProfileProvider>");
  }
  return ctx;
}
