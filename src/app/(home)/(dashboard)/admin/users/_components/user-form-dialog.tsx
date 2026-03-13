"use client";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useOrganizations } from "@/hooks/admin/use-organizations";
import { useRoles } from "@/hooks/admin/use-roles";
import { useTeamsList } from "@/hooks/admin/use-teams";
import {
    useCreateUser,
    useSetUserStatus,
    useUpdateUser,
} from "@/hooks/admin/use-users";
import type { AdminUserDetail } from "@/types/admin.types";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: AdminUserDetail; // pass to enter edit mode
  defaultOrganizationId?: string;
}

interface FormValues {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  systemRoleId: string;
  organizationId: string;
  membershipRoleId: string;
  teamId: string;
  active: boolean;
}

export function UserFormDialog({
  open,
  onOpenChange,
  user,
  defaultOrganizationId,
}: Props) {
  const isEdit = !!user;

  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const setStatus = useSetUserStatus();

  const [selectedOrgId, setSelectedOrgId] = useState(
    defaultOrganizationId ?? "",
  );
  const [showPw, setShowPw] = useState(false);

  const { data: orgsData } = useOrganizations({ page: 0, size: 200 });
  const { data: sysRoles } = useRoles({ page: 0, size: 200 });
  const { data: orgRoles } = useRoles({
    page: 0,
    size: 200,
    organizationId: selectedOrgId || undefined,
  });
  const { data: teams } = useTeamsList(selectedOrgId || undefined);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      firstName: "",
      lastName: "",
      username: "",
      email: "",
      password: "",
      systemRoleId: "",
      organizationId: defaultOrganizationId ?? "",
      membershipRoleId: "",
      teamId: "",
      active: true,
    },
  });

  /* populate on edit open */
  useEffect(() => {
    if (!open) return;
    if (user) {
      reset({
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
        password: "",
        systemRoleId: user.baseRole?.roleId ?? "",
        organizationId: defaultOrganizationId ?? "",
        membershipRoleId: "",
        teamId: "",
        active: user.active,
      });
      setSelectedOrgId(defaultOrganizationId ?? "");
    } else {
      reset({
        firstName: "",
        lastName: "",
        username: "",
        email: "",
        password: "",
        systemRoleId: "",
        organizationId: defaultOrganizationId ?? "",
        membershipRoleId: "",
        teamId: "",
        active: true,
      });
      setSelectedOrgId(defaultOrganizationId ?? "");
    }
  }, [open, user, defaultOrganizationId, reset]);

  const orgId = watch("organizationId");
  const systemRoleId = watch("systemRoleId");
  const membershipRole = watch("membershipRoleId");
  const teamId = watch("teamId");
  const active = watch("active");

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  const onSubmit = async (vals: FormValues) => {
    if (isEdit) {
      /* ── edit: update profile + optionally toggle status ── */
      const updates: Promise<unknown>[] = [
        updateUser.mutateAsync({
          userId: user!.userId,
          payload: {
            firstName: vals.firstName.trim(),
            lastName: vals.lastName.trim(),
            username: vals.username.trim(),
            email: user!.email, // email is immutable
            roleId: vals.systemRoleId || user!.baseRole?.roleId || "",
          },
        }),
      ];

      if (vals.active !== user!.active) {
        updates.push(
          setStatus.mutateAsync({ userId: user!.userId, active: vals.active }),
        );
      }

      try {
        await Promise.all(updates);
        toast.success("User updated");
        handleClose();
      } catch {
        toast.error("Failed to update user");
      }
      return;
    }

    /* ── create ── */
    if (!vals.systemRoleId) {
      toast.error("System role is required");
      return;
    }

    try {
      await createUser.mutateAsync({
        firstName: vals.firstName.trim(),
        lastName: vals.lastName.trim(),
        username: vals.username.trim(),
        email: vals.email.trim(),
        password: vals.password,
        roleId: vals.systemRoleId,
        organizationId: vals.organizationId || undefined,
        membershipRoleId: vals.membershipRoleId || undefined,
        teamId: vals.teamId || undefined,
      });
      toast.success("User created");
      handleClose();
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to create user",
      );
    }
  };

  const busy =
    createUser.isPending ||
    updateUser.isPending ||
    setStatus.isPending ||
    isSubmitting;

  /* option lists for SearchableSelect */
  const orgOptions = (orgsData?.content ?? []).map((o) => ({
    value: o.organizationId,
    label: o.name,
    hint: o.slug,
  }));
  const sysRoleOptions = (sysRoles?.content ?? []).map((r) => ({
    value: r.roleId,
    label: r.displayName,
    hint: r.roleName,
  }));
  const orgRoleOptions = (orgRoles?.content ?? []).map((r) => ({
    value: r.roleId,
    label: r.displayName,
    hint: r.roleName,
  }));
  const teamOptions = (teams ?? []).map((t) => ({
    value: t.teamId,
    label: t.name,
    hint: t.description,
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit User" : "Add User"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update profile details. Use the Orgs & Teams tab to manage memberships."
                : "Create a user account directly. Optionally add to an organization."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* ── Profile ─────────────────────────────────────────────────── */}
            <Section title="Profile">
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="First Name"
                  required
                  error={errors.firstName?.message}
                >
                  <Input
                    placeholder="Jane"
                    {...register("firstName", { required: "Required" })}
                  />
                </Field>
                <Field
                  label="Last Name"
                  required
                  error={errors.lastName?.message}
                >
                  <Input
                    placeholder="Doe"
                    {...register("lastName", { required: "Required" })}
                  />
                </Field>
              </div>

              <Field
                label="Email"
                required={!isEdit}
                error={errors.email?.message}
              >
                <Input
                  type="email"
                  placeholder="jane@example.com"
                  readOnly={isEdit}
                  className={isEdit ? "bg-muted cursor-not-allowed" : ""}
                  {...register("email", {
                    required: !isEdit ? "Required" : false,
                  })}
                />
                {isEdit && (
                  <p className="text-xs text-muted-foreground">
                    Email cannot be changed after account creation.
                  </p>
                )}
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Username"
                  required
                  error={errors.username?.message}
                >
                  <Input
                    placeholder="janedoe"
                    autoComplete="username"
                    {...register("username", {
                      required: "Required",
                      minLength: { value: 3, message: "Min 3 chars" },
                      pattern: {
                        value: /^[a-zA-Z0-9._-]+$/,
                        message: "Letters, numbers, . _ -",
                      },
                    })}
                  />
                </Field>

                {isEdit && (
                  <div className="flex flex-col gap-1.5 justify-end pb-0.5">
                    <Label>Account Status</Label>
                    <div className="flex items-center gap-2 h-10">
                      <Switch
                        checked={active}
                        onCheckedChange={(v) => setValue("active", v)}
                      />
                      <span className="text-sm text-muted-foreground">
                        {active ? "Active" : "Inactive (login blocked)"}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {!isEdit && (
                <Field
                  label="Password"
                  required
                  error={errors.password?.message}
                >
                  <div className="relative">
                    <Input
                      type={showPw ? "text" : "password"}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      className="pr-9"
                      {...register("password", {
                        required: "Required",
                        minLength: { value: 8, message: "Min 8 characters" },
                      })}
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPw((v) => !v)}
                    >
                      {showPw ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    User can change this after first login.
                  </p>
                </Field>
              )}
            </Section>

            <Separator />

            {/* ── System Role ──────────────────────────────────────────────── */}
            <Section title="System Role">
              <Field label="Role" required>
                <SearchableSelect
                  options={sysRoleOptions}
                  value={systemRoleId}
                  onValueChange={(v) => setValue("systemRoleId", v)}
                  placeholder="Search system roles…"
                  emptyText="No roles found"
                />
                <p className="text-xs text-muted-foreground">
                  System-level role (e.g. USER, MANAGER) applied globally.
                </p>
              </Field>
            </Section>

            {/* ── Organization (create only) ───────────────────────────────── */}
            {!isEdit && (
              <>
                <Separator />
                <Section
                  title="Organization"
                  subtitle="Optional — place the user in an org immediately, or skip and add later."
                >
                  <Field label="Organization">
                    <SearchableSelect
                      options={orgOptions}
                      value={orgId}
                      onValueChange={(v) => {
                        setValue("organizationId", v);
                        setSelectedOrgId(v);
                        setValue("membershipRoleId", "");
                        setValue("teamId", "");
                      }}
                      placeholder="Search organizations…"
                      emptyText="No organizations found"
                    />
                  </Field>

                  {orgId && (
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Org Role" hint="optional">
                        <SearchableSelect
                          options={orgRoleOptions}
                          value={membershipRole}
                          onValueChange={(v) => setValue("membershipRoleId", v)}
                          placeholder="No role…"
                          emptyText="No roles in this org"
                        />
                      </Field>
                      <Field label="Team" hint="optional">
                        <SearchableSelect
                          options={teamOptions}
                          value={teamId}
                          onValueChange={(v) => setValue("teamId", v)}
                          placeholder="No team…"
                          emptyText="No teams in this org"
                        />
                      </Field>
                    </div>
                  )}
                </Section>
              </>
            )}
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy
                ? isEdit
                  ? "Saving…"
                  : "Creating…"
                : isEdit
                  ? "Save Changes"
                  : "Create User"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ── small layout helpers ─────────────────────────────────────────────────── */

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </p>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
        )}
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <Label>
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
        {hint && (
          <span className="text-muted-foreground font-normal ml-1 text-xs">
            ({hint})
          </span>
        )}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
