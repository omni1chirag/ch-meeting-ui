"use client";

import { cn } from "@/lib/utils";
import { Droplet, Laptop, Moon, Sun, SunMoon } from "lucide-react";
import { Card } from "../ui/card";
import ColorPicker from "../ui/custom-color-picker";
import { useThemeColor } from "./theme-color-provider";

export function AppearanceSettings() {
  const {
    theme,
    setTheme,
    themeColor,
    setThemeColor,
    chatColorTheme,
    setChatColorTheme,
  } = useThemeColor();

  

  return (
    <div className="space-y-2 h-[70vh] grid-cols-1 gap-8 overflow-y-auto pr-2 md:grid-cols-[280px_1fr]">
      <Card className="px-5 pt-2 pb-4">
        <div className="flex flex-col gap-3">
          {/* Light / Dark Mode Toggle */}
          <div className="space-y-2">
            <label className="text-base flex gap-2 pt-2 items-center font-semibold tracking-wider">
              <SunMoon className="h-4 w-4" />
              Theme
            </label>
            <div className="grid grid-cols-3 gap-2 mt-1">
              <ThemeButton
                mode="light"
                current={theme}
                onClick={() => setTheme("light")}
                icon={<Sun className="h-4 w-4" />}
              />
              <ThemeButton
                mode="dark"
                current={theme}
                onClick={() => setTheme("dark")}
                icon={<Moon className="h-4 w-4" />}
              />
              <ThemeButton
                mode="system"
                current={theme}
                onClick={() => setTheme("system")}
                icon={<Laptop className="h-4 w-4" />}
              />
            </div>
          </div>

          {/* Accent Color Picker */}
          <div className="space-y-2">
            <label className="text-base flex gap-2 pt-2 items-center font-semibold tracking-wider">
              <Droplet className="h-4 w-4" />
              Accent Color
            </label>
            <div className="flex gap-3 mt-1">
              <ColorDot
                active={themeColor === "slate"}
                onClick={() => setThemeColor("slate")}
                className="bg-slate-950 dark:bg-slate-100"
              />
              <ColorDot
                active={themeColor === "blue"}
                onClick={() => setThemeColor("blue")}
                className="bg-blue-600"
              />
              <ColorDot
                active={themeColor === "violet"}
                onClick={() => setThemeColor("violet")}
                className="bg-violet-600"
              />
            </div>
          </div>
        </div>
      </Card>
      <Card className="p-0! space-y-2">
        <ColorPicker
          selectedColor={chatColorTheme ?? "#3b82f6"}
          onColorChange={(value) => {
            setChatColorTheme(value);
          }}
          showPreview
        />
      </Card>
    </div>
  );
}

// --- Helper Components ---

interface ColorDotProps {
  active: boolean;
  onClick: () => void;
  className: string;
}

function ColorDot({ active, onClick, className }: ColorDotProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "h-8 w-8 rounded-full ring-offset-2 transition-all ring-offset-background",
        className,
        active ? "ring-2 ring-primary scale-110" : "hover:scale-105"
      )}
      aria-label="Select color theme"
    />
  );
}

interface ThemeButtonProps {
  mode: string;
  current: string | undefined;
  onClick: () => void;
  icon: React.ReactNode;
}

function ThemeButton({ mode, current, onClick, icon }: ThemeButtonProps) {
  const isActive = current === mode;
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-2 rounded-md border p-2 text-sm font-medium transition-all hover:bg-accent hover:text-accent-foreground",
        isActive && "border-primary bg-accent text-accent-foreground"
      )}
    >
      {icon}
      <span className="capitalize">{mode}</span>
    </button>
  );
}
