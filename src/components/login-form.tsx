"use client";

import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { LoginFormValues, loginSchema } from "./schema/login.schema";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import Link from "next/link";
import { authenticate } from "@/app/actions/auth-actions";
import { fetchNotificationCount } from "@/services/notification.service";
import { toast } from "sonner";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);

  const redirectUrl = searchParams.get("redirect") || "/dashboard";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const [isReturningUser, setIsReturningUser] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    const hasVisited = localStorage.getItem("hasVisited");

    const setUserReturned = (flag: boolean) => {
      setIsReturningUser(flag);
      setHasMounted(true);
    }
    if (!hasVisited) {
      localStorage.setItem("hasVisited", "true");
      setUserReturned(false);
    } else {
      setUserReturned(true);
    }
  }, []);

  async function onSubmit(values: LoginFormValues) {
    const success = await authenticate(values.username, values.password);
    if (success) {
      router.push(redirectUrl);
      fetchNotificationCount("unread").then((count) => {
        if (count > 0) {
          setTimeout(() => {
            toast.info("New Notification", {
              description: "You have new notifications.",
            });
          }, 5000);
        }
      });
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-white/20 shadow-2xl">
        <CardHeader className="text-center space-y-2">
          <div className="flex justify-center">
            <LogIn className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">
            {hasMounted && isReturningUser ? "Welcome back" : "Welcome"}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Sign in to your Communication Hub account
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
              <Field>
                <FieldLabel>Username</FieldLabel>
                <Input
                  {...register("username")}
                  placeholder="Enter your username"
                  autoComplete="username"
                />
                {errors.username && (
                  <p className="text-sm text-red-600">
                    {errors.username.message}
                  </p>
                )}
              </Field>

              <Field>
                <FieldLabel>Password</FieldLabel>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </Field>

              {errors.root && (
                <p className="text-sm text-red-600 text-center">
                  {errors.root.message}
                </p>
              )}

              <Field>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    "Signing in..."
                  ) : (
                    <span className="flex items-center gap-2">
                      <LogIn className="h-4 w-4" />
                      Sign In
                    </span>
                  )}
                </Button>
                <div className="flex items-center justify-between mt-2">
                  <FieldDescription className="text-right">
                    <Link href="/forgot-password" className="text-sm font-semibold text-primary">
                      Forgot Password?
                    </Link>
                  </FieldDescription>
                  <FieldDescription className="text-left">
                    Don&apos;t have an account?{" "}
                    <Link href="/signup" className="font-semibold text-primary">
                      Sign up
                    </Link>
                  </FieldDescription></div>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
