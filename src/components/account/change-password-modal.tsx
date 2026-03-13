"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ChangePasswordForm } from "./change-password-form";

type ChangePasswordModalProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

export function ChangePasswordModal({ open, onOpenChange }: ChangePasswordModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden">
        {/* Optional: match your dark look */}
        <div className="bg-linear-to-b from-slate-950 to-slate-900 text-white">
          <div className="p-6">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold flex items-center gap-2">
                Change Password
              </DialogTitle>
              <DialogDescription className="text-white/70">
                Update your password to keep your account secure.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="px-6 pb-6">
            <ChangePasswordForm onSuccess={() => onOpenChange(false)} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
