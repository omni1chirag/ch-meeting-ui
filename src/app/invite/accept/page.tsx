"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { apiClient } from "@/lib/api-client";
import {
    Building2,
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
    Link,
    Loader2,
    Shield,
    Users,
    XCircle,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

/* ── types ─────────────────────────────────────────────────────────────────── */

interface ValidationData {
  email: string;
  organizationName: string;
  roleName?: string;
  teamName?: string;
  requiresRegistration: boolean;
}

type PageState =
  | { kind: "loading" }
  | { kind: "invalid"; message: string }
  | { kind: "ready"; data: ValidationData }
  | { kind: "success"; organizationName: string };

interface RegFields {
  firstName: string;
  lastName: string;
  username: string;
  password: string;
  confirmPassword: string;
}

/* ── page ──────────────────────────────────────────────────────────────────── */

export default function InviteAcceptPage() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") ?? "";

  const [state, setState] = useState<PageState>({ kind: "loading" });
  const [submitting, setSubmitting] = useState(false);

  /* validate token on mount */
  useEffect(() => {
    if (!token) {
      setState({ kind: "invalid", message: "No invitation token found in this link." });
      return;
    }
    apiClient
      .get(`/v1/invitations/validate?token=${encodeURIComponent(token)}`)
      .then((res) => {
        // backend: ResponseBody<InvitationValidationResponse> → .data.data
        const d = (res.data as { data: ValidationData }).data;
        setState({ kind: "ready", data: d });
      })
      .catch((err) => {
        const msg =
          err?.response?.data?.message ??
          "This invitation link is invalid or has expired.";
        setState({ kind: "invalid", message: msg });
      });
  }, [token]);

  /* accept helper */
  const accept = async (extra?: Omit<RegFields, "confirmPassword">) => {
    setSubmitting(true);
    try {
      await apiClient.post("/v1/invitations/accept", { token, ...extra });
      const orgName =
        state.kind === "ready" ? state.data.organizationName : "the organization";
      setState({ kind: "success", organizationName: orgName });
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ── render states ────────────────────────────────────────────────────────── */

  if (state.kind === "loading") return <Spinner />;
  if (state.kind === "invalid") return <ErrorCard message={state.message} />;
  if (state.kind === "success")
    return <SuccessCard orgName={state.organizationName} router={router} />;

  const { data } = state;

  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/40 to-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-4">

        {/* invitation context — always shown */}
        <ContextCard data={data} />

        {/* action card — differs by existing vs new user */}
        {data.requiresRegistration ? (
          <RegistrationCard
            email={data.email}
            orgName={data.organizationName}
            submitting={submitting}
            onSubmit={({ confirmPassword: _cp, ...rest }) => accept(rest)}
          />
        ) : (
          <JoinCard
            orgName={data.organizationName}
            submitting={submitting}
            onJoin={() => accept()}
          />
        )}
      </div>
    </div>
  );
}

/* ── context card ──────────────────────────────────────────────────────────── */

function ContextCard({ data }: { data: ValidationData }) {
  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <Building2 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">You&apos;ve been invited</CardTitle>
            <CardDescription className="mt-0.5">
              <span className="font-medium text-foreground">{data.email}</span>
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-3 mb-3">
          <Building2 className="h-5 w-5 text-muted-foreground shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground">Organization</p>
            <p className="font-semibold text-sm">{data.organizationName}</p>
          </div>
        </div>

        {(data.roleName || data.teamName) && (
          <div className="grid grid-cols-2 gap-2">
            {data.roleName && (
              <div className="flex items-center gap-2 rounded-lg bg-muted/40 p-2.5">
                <Shield className="h-4 w-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Role</p>
                  <Badge variant="secondary" className="text-xs mt-0.5 h-5">
                    {data.roleName}
                  </Badge>
                </div>
              </div>
            )}
            {data.teamName && (
              <div className="flex items-center gap-2 rounded-lg bg-muted/40 p-2.5">
                <Users className="h-4 w-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Team</p>
                  <Badge variant="secondary" className="text-xs mt-0.5 h-5">
                    {data.teamName}
                  </Badge>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── registration card ─────────────────────────────────────────────────────── */

function RegistrationCard({
  email,
  orgName,
  submitting,
  onSubmit,
}: {
  email: string;
  orgName: string;
  submitting: boolean;
  onSubmit: (v: RegFields) => void;
}) {
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegFields>({
    defaultValues: { firstName: "", lastName: "", username: "", password: "", confirmPassword: "" },
  });

  const pw = watch("password");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <KeyRound className="h-4 w-4" />
          Create your account
        </CardTitle>
        <CardDescription>
          Set up your credentials to join {orgName}.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          {/* name row */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="First Name" required error={errors.firstName?.message}>
              <Input placeholder="Jane" {...register("firstName", { required: "Required" })} />
            </Field>
            <Field label="Last Name" required error={errors.lastName?.message}>
              <Input placeholder="Doe" {...register("lastName", { required: "Required" })} />
            </Field>
          </div>

          {/* email — locked */}
          <Field label="Email">
            <Input value={email} readOnly className="bg-muted cursor-not-allowed text-muted-foreground" />
            <p className="text-xs text-muted-foreground">
              Pre-filled from your invitation — cannot be changed.
            </p>
          </Field>

          {/* username */}
          <Field label="Username" required error={errors.username?.message}>
            <Input
              placeholder="janedoe"
              autoComplete="username"
              {...register("username", {
                required: "Required",
                minLength: { value: 3, message: "At least 3 characters" },
                maxLength: { value: 30, message: "Max 30 characters" },
                pattern: {
                  value: /^[a-zA-Z0-9._-]+$/,
                  message: "Letters, numbers, . _ - only",
                },
              })}
            />
          </Field>

          <Separator />

          {/* password */}
          <Field label="Password" required error={errors.password?.message}>
            <PasswordInput
              show={showPw}
              onToggle={() => setShowPw((v) => !v)}
              autoComplete="new-password"
              {...register("password", {
                required: "Required",
                minLength: { value: 8, message: "At least 8 characters" },
              })}
            />
          </Field>

          <Field label="Confirm Password" required error={errors.confirmPassword?.message}>
            <PasswordInput
              show={showConfirm}
              onToggle={() => setShowConfirm((v) => !v)}
              autoComplete="new-password"
              {...register("confirmPassword", {
                required: "Required",
                validate: (v) => v === pw || "Passwords do not match",
              })}
            />
          </Field>
        </CardContent>

        <CardFooter className="mt-10 px-6 pb-6 pt-0 border-t">
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Creating account…</>
            ) : (
              "Create Account & Join"
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

/* ── join card (existing user) ─────────────────────────────────────────────── */

function JoinCard({
  orgName,
  submitting,
  onJoin,
}: {
  orgName: string;
  submitting: boolean;
  onJoin: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Join {orgName}</CardTitle>
        <CardDescription>
          Your account already exists. Accept the invitation to join this organization.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button className="w-full" onClick={onJoin} disabled={submitting}>
          {submitting ? (
            <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Joining…</>
          ) : (
            <><Building2 className="h-4 w-4 mr-2" />Accept & Join {orgName}</>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

/* ── state screens ─────────────────────────────────────────────────────────── */

function Spinner() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-3">
        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground mx-auto" />
        <p className="text-sm text-muted-foreground">Validating your invitation…</p>
      </div>
    </div>
  );
}

function ErrorCard({ message }: { message: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="flex items-start gap-3">
            <XCircle className="h-6 w-6 text-destructive shrink-0 mt-0.5" />
            <div>
              <CardTitle className="text-base">Invalid Invitation</CardTitle>
              <CardDescription className="mt-1">{message}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardFooter>
          <Button variant="outline" className="w-full" asChild>
            <Link className="text-foreground" href="/">Go to Home</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

function SuccessCard({
  orgName,
  router,
}: {
  orgName: string;
  router: ReturnType<typeof useRouter>;
}) {
  useEffect(() => {
    const t = setTimeout(() => router.push("/login"), 3500);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-6 w-6 text-green-500 shrink-0 mt-0.5" />
            <div>
              <CardTitle className="text-base">You&apos;re in!</CardTitle>
              <CardDescription className="mt-1">
                You&apos;ve joined <strong>{orgName}</strong>. Redirecting you to login in a moment…
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardFooter>
          <Button className="w-full" onClick={() => router.push("/login")}>
            Go to Login
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

/* ── small helpers ─────────────────────────────────────────────────────────── */

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <Label>
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

const PasswordInput = ({
  show,
  onToggle,
  ...rest
}: {
  show: boolean;
  onToggle: () => void;
} & React.ComponentPropsWithoutRef<"input">) => (
  <div className="relative">
    <Input type={show ? "text" : "password"} className="pr-9" {...rest} />
    <button
      type="button"
      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
      onClick={onToggle}
      tabIndex={-1}
    >
      {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  </div>
);