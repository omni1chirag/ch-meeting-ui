"use client";

import { useTheme } from "next-themes";
import { createContext, useContext, useEffect, useState } from "react";

export type ThemeColor = "slate" | "blue" | "violet";

interface ThemeColorContextType {
  theme: string | undefined;
  setTheme: (theme: "light" | "dark" | "system") => void;

  themeColor: ThemeColor;
  setThemeColor: (color: ThemeColor) => void;

  chatColorTheme: string;
  setChatColorTheme: (color: string) => void;
}

const ThemeColorContext = createContext<ThemeColorContextType | null>(null);

export function ThemeColorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme, setTheme } = useTheme();
  const [themeColor, setThemeColor] = useState<ThemeColor>("slate");
  const [chatColorTheme, setChatColorTheme] = useState("#3b82f6");

  useEffect(() => {
    const updateTheme = async (color: ThemeColor) => {
      setThemeColor(color);
    };
    if (typeof window !== "undefined") {
      const savedColor = localStorage.getItem("theme-color") as ThemeColor;
      if (savedColor && ["slate", "blue", "violet"].includes(savedColor)) {
        updateTheme(savedColor);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const root = window.document.body;
      root.classList.remove("theme-blue", "theme-violet");

      if (themeColor !== "slate") {
        root.classList.add(`theme-${themeColor}`);
      }
      localStorage.setItem("theme-color", themeColor);
    }
  }, [themeColor]);

  return (
    <ThemeColorContext.Provider
      value={{
        theme,
        setTheme,
        themeColor,
        setThemeColor,
        chatColorTheme,
        setChatColorTheme,
      }}
    >
      {children}
    </ThemeColorContext.Provider>
  );
}

export const useThemeColor = () => {
  const context = useContext(ThemeColorContext);
  if (!context) {
    throw new Error("useThemeColor must be used within ThemeProvider");
  }
  return context;
};
