"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Eye, EyeOff, CheckCircle2 } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";

import { resetPassword } from "@/app/actions/auth-actions";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [resetToken, setResetToken] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = sessionStorage.getItem("fp_resetToken") || "";
    if (!t) {
      router.replace("/forgot-password");
      return;
    }
    setResetToken(t);
  }, [router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    const ok = await resetPassword(resetToken, newPassword, confirmPassword);
    setLoading(false);

    if (ok) {
      sessionStorage.removeItem("fp_email");
      sessionStorage.removeItem("fp_resetToken");
      router.replace("/?reset=success");
    }
  }

  const mismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4">
      <Image
        src="/images/backgroundLoginSignup.jpg"
        alt="Background"
        fill
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-black/40" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2 text-white">
          <span className="text-2xl font-semibold">Communication Hub</span>
        </div>

        <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-white/20 shadow-2xl">
          <CardHeader className="text-center space-y-2">
            <div className="flex justify-center">
              <KeyRound className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold">Set New Password</CardTitle>
            <CardDescription>
              Create a strong password to secure your account.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={onSubmit} noValidate>
              <FieldGroup>
                <Field>
                  <FieldLabel>New Password</FieldLabel>
                  <div className="relative">
                    <Input
                      type={showNew ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Create new password"
                      className="pr-10"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((p) => !p)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                    >
                      {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <FieldDescription className="text-xs">
                    Must include uppercase, lowercase, number, and special character.
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel>Confirm New Password</FieldLabel>
                  <div className="relative">
                    <Input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="pr-10"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((p) => !p)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                    >
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  {mismatch && (
                    <p className="text-sm text-red-600 mt-1">
                      Passwords do not match.
                    </p>
                  )}
                </Field>

                <Field>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={loading || !newPassword || !confirmPassword || mismatch}
                  >
                    {loading ? (
                      "Updating..."
                    ) : (
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        Reset Password
                      </span>
                    )}
                  </Button>

                  <FieldDescription className="text-center">
                    Back to{" "}
                    <Link href="/" className="font-semibold text-primary">
                      Sign in
                    </Link>
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-white/80">
          After reset, you’ll be redirected to Sign in.
        </p>
      </div>
    </div>
  );
}
