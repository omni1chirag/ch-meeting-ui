"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { changePassword } from "@/app/actions/auth-actions";

export function ChangePasswordForm({ onSuccess }: { readonly onSuccess?: () => void }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);

  const mismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;

  async function onSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (mismatch) return;

    setLoading(true);
    const ok = await changePassword(currentPassword, newPassword, confirmPassword);
    setLoading(false);

    if (ok) {
      toast.success("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onSuccess?.();
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        <Field>
          <FieldLabel className="text-white">Current Password</FieldLabel>
          <div className="relative">
            <Input
              type={showCurrent ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="pr-10 bg-white/5 border-white/10 text-white placeholder:text-white/40"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((p) => !p)}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-white/60 hover:text-white"
            >
              {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>

        <Field>
          <FieldLabel className="text-white">New Password</FieldLabel>
          <div className="relative">
            <Input
              type={showNew ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Create new password"
              className="pr-10 bg-white/5 border-white/10 text-white placeholder:text-white/40"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowNew((p) => !p)}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-white/60 hover:text-white"
            >
              {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <FieldDescription className="text-xs text-white/60">
            Must include uppercase, lowercase, number, and special character.
          </FieldDescription>
        </Field>

        <Field>
          <FieldLabel className="text-white">Confirm New Password</FieldLabel>
          <div className="relative">
            <Input
              type={showConfirm ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="pr-10 bg-white/5 border-white/10 text-white placeholder:text-white/40"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((p) => !p)}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-white/60 hover:text-white"
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {mismatch && <p className="text-sm text-red-400 mt-1">Passwords do not match.</p>}
        </Field>

        <Field>
          <Button
            type="submit"
            className="w-full"
            disabled={loading || !currentPassword || !newPassword || !confirmPassword || mismatch}
          >
            {loading ? "Updating..." : "Update Password"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
