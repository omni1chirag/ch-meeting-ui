"use client";

import { useThemeColor } from "@/components/themes/theme-color-provider";
import { UserProfile } from "@/types/user";
import { createContext, useContext, useEffect, useState } from "react";

type UserContextType = {
  user: UserProfile | null;
  setUser: (user: UserProfile) => void;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isGuest: boolean;
};

const UserContext = createContext<UserContextType | null>(null);

export function UserProvider({
  initialUser,
  children,
}: {
  readonly initialUser: UserProfile;
  readonly children: React.ReactNode;
}) {
  const [user, setUser] = useState<UserProfile | null>(initialUser);
  const { setTheme, setThemeColor, setChatColorTheme } = useThemeColor();

  useEffect(() => {
    const preference = user?.preference;
    if (preference) {
      const { chatColorTheme, themeColor, accentColor } = preference;
      if (themeColor) {
        setTheme(themeColor);
      }
      if (chatColorTheme) {
        setChatColorTheme(chatColorTheme);
      }
      if (accentColor) {
        setThemeColor(accentColor);
      }
    }
  }, [user, setTheme, setChatColorTheme, setThemeColor]);

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    // Super admin has all permissions
    if (user.roleType === "SUPER_ADMIN") return true;
    return user.permissions?.includes(permission) ?? false;
  };

  const hasRole = (role: string): boolean => {
    if (!user) return false;
    return user.roleName?.toUpperCase() === role.toUpperCase();
  };

  const value: UserContextType = {
    user,
    setUser,
    hasPermission,
    hasRole,
    isSuperAdmin: user?.roleType === "SUPER_ADMIN",
    isAdmin: user?.roleType === "ADMIN" || user?.roleName?.toUpperCase() === "ADMIN",
    isGuest: user?.roleType === "GUEST_USER",
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUser must be used inside UserProvider");
  }
  return ctx;
}