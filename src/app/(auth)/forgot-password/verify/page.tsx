"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, ArrowRight, RotateCcw } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import Link from "next/link";
import { verifyResetOtp, forgotPassword } from "@/app/actions/auth-actions";

export default function VerifyOtpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  useEffect(() => {
    const e = sessionStorage.getItem("fp_email") || "";
    if (!e) {
      router.replace("/forgot-password");
      return;
    }
    setEmail(e);
  }, [router]);

  async function onVerify(e: React.FormEvent) {
    e.preventDefault();
    if (otp.length !== 6) return;

    setLoading(true);
    const resetToken = await verifyResetOtp(email, otp);
    setLoading(false);

    if (resetToken) {
      sessionStorage.setItem("fp_resetToken", resetToken);
      router.push("/forgot-password/reset");
    }
  }

  async function onResend() {
    setResendLoading(true);
    await forgotPassword(email);
    setResendLoading(false);
  }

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
              <ShieldCheck className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold">Verify OTP</CardTitle>
            <CardDescription>
              Enter the 6-digit OTP sent to your email.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={onVerify} noValidate>
              <FieldGroup>
                <Field>
                  <FieldLabel>Email</FieldLabel>
                  <Input value={email} readOnly className="opacity-90" />
                  <FieldDescription className="text-xs">
                    OTP sent to your registered email.
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel>OTP</FieldLabel>
                  <Input
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="Enter 6-digit OTP"
                    inputMode="numeric"
                    maxLength={6}
                  />
                  <FieldDescription className="text-xs">
                    OTP expires in a few minutes. Use the latest OTP.
                  </FieldDescription>
                </Field>

                <Field className="flex flex-col gap-2">
                  <Button type="submit" className="w-full" disabled={otp.length !== 6 || loading}>
                    {loading ? (
                      "Verifying..."
                    ) : (
                      <span className="flex items-center gap-2">
                        Verify <ArrowRight className="h-4 w-4" />
                      </span>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={onResend}
                    disabled={!email || resendLoading}
                  >
                    {resendLoading ? (
                      "Resending..."
                    ) : (
                      <span className="flex items-center gap-2">
                        <RotateCcw className="h-4 w-4" />
                        Resend OTP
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
          Didn’t get OTP? Check spam or try resending.
        </p>
      </div>
    </div>
  );
}
