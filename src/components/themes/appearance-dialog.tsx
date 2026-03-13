"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AppearanceSettings } from "./appearance-settings";

interface AppearanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AppearanceDialog({
  open,
  onOpenChange,
}: AppearanceDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
