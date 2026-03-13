"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import { updateUserAppearance } from "@/services/user.service";
import { Settings } from "lucide-react";
import { useRef } from "react";
import { AppearanceSettings } from "./appearance-settings";
import { useThemeColor } from "./theme-color-provider";

export default function SettingsModal() {
  const { theme, themeColor, chatColorTheme } = useThemeColor();
  const wasOpenRef = useRef(false);
  const handleOpenChange = async (open: boolean) => {
    // modal just closed
    if (wasOpenRef.current && !open) {
      await updateUserAppearance(theme ?? "system", themeColor, chatColorTheme);
    }

    wasOpenRef.current = open;
  };

  return (
    <Dialog onOpenChange={handleOpenChange}>
      {/* This is the Button that appears in the Sidebar */}
      <DialogTrigger asChild>
        <SidebarMenuButton tooltip="Appearance">
          <Settings className="w-4 h-4" />
          <span>Appearance</span>
        </SidebarMenuButton>
      </DialogTrigger>

      {/* This is the Window that opens */}
      <DialogContent className="w-[70vw] max-w-none">
        <DialogHeader>
          <DialogTitle>Appearance</DialogTitle>
          <DialogDescription>
            Customize the look and feel of the workspace.
          </DialogDescription>
        </DialogHeader>

        <div className="py-0">
          <AppearanceSettings />
        </div>
      </DialogContent>
    </Dialog>
  );
}
