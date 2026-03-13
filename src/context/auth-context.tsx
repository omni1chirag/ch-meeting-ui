"use client";

import { SessionUser, UserProfile } from "@/types/user";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getSessionUser, logout as logoutAction } from "@/app/actions/auth-actions";
import { useRouter } from "next/navigation";

type AuthContextType = {
  user: SessionUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  
  // Permission checks
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  isSuperAdmin: boolean;
  isGuest: boolean;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchUser = useCallback(async () => {
    try {
      setLoading(true);
      const userData = await getSessionUser();
      setUser(userData);
    } catch (error) {
      console.error("Failed to fetch user:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const logout = async () => {
    try {
      await logoutAction();
      setUser(null);
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    // Super admin has all permissions
    if (user.roles?.includes("SUPER_ADMIN")) return true;
    return user.permissions?.includes(permission) ?? false;
  };

  const hasRole = (role: string): boolean => {
    if (!user) return false;
    return user.roles?.includes(role) ?? false;
  };

  const hasAnyRole = (roles: string[]): boolean => {
    if (!user) return false;
    return roles.some((role) => user.roles?.includes(role)) ?? false;
  };

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated: !!user,
    refreshUser: fetchUser,
    logout,
    hasPermission,
    hasRole,
    hasAnyRole,
    isSuperAdmin: user?.roles?.includes("SUPER_ADMIN") ?? false,
    isGuest: user?.roles?.includes("GUEST_USER") ?? false,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}