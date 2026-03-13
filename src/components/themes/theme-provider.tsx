"use client";

import { ThemeProvider as NextThemesProvider, type ThemeProviderProps } from "next-themes"; // If you are using next-themes v0.3+, you might need to import ThemeProviderProps
import { ThemeColorProvider } from "./theme-color-provider";

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider {...props}>
      <ThemeColorProvider>{children}</ThemeColorProvider>
    </NextThemesProvider>
  );
}
