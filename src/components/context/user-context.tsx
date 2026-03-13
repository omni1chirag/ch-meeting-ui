"use client";

import { UserProfile } from "@/types/user";
import { createContext, useContext, useEffect, useState } from "react";
import { useThemeColor } from "../themes/theme-color-provider";
import { useAuth } from "./auth-conext";

type UserContextType = {
  user: UserProfile;
  setUser: (user: UserProfile) => void;
};

const UserContext = createContext<UserContextType | null>(null);

export function UserProvider({
  initialUser,
  children,
}: {
  readonly initialUser: UserProfile;
  readonly children: React.ReactNode;
}) {
  const { setAuthenticated } = useAuth();
  const [user, setUser] = useState(initialUser);
  const { setTheme, setThemeColor, setChatColorTheme } = useThemeColor();
  useEffect(() => {
    setAuthenticated(true);
  }, [setAuthenticated]);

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
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) {
    // return { user: {} as UserProfile, setUser: () => {} };
    throw new Error("useUser must be used inside UserProvider");
  }
  return ctx;
}
