"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mail, ArrowRight } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";

import { forgotPassword } from "@/app/actions/auth-actions";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const ok = await forgotPassword(email);
    setLoading(false);

    // always proceed (don’t reveal email existence)
    sessionStorage.setItem("fp_email", email);
    router.push("/forgot-password/verify");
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
              <Mail className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold">Forgot Password</CardTitle>
            <CardDescription>
              Enter your registered email to receive an OTP.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={onSubmit} noValidate>
              <FieldGroup>
                <Field>
                  <FieldLabel>Registered Email</FieldLabel>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john.doe@example.com"
                    autoComplete="email"
                  />
                  <FieldDescription className="text-xs">
                    We’ll send a 6-digit OTP to this email (if it exists).
                  </FieldDescription>
                </Field>

                <Field>
                  <Button type="submit" className="w-full" disabled={!email || loading}>
                    {loading ? (
                      "Sending OTP..."
                    ) : (
                      <span className="flex items-center gap-2">
                        Send OTP <ArrowRight className="h-4 w-4" />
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
          If you didn’t request a reset, you can ignore this.
        </p>
      </div>
    </div>
  );
}
