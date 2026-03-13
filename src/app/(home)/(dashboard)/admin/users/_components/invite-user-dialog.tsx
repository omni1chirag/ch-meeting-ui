"use client";

import { Badge } from "@/components/ui/badge";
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
import { useSendInvitation } from "@/hooks/admin/use-invitations";
import { useOrganizations } from "@/hooks/admin/use-organizations";
import { useRoles } from "@/hooks/admin/use-roles";
import { useTeamsList } from "@/hooks/admin/use-teams";
import { Building2, Mail, Send, Shield, Users } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultOrganizationId?: string;
}

interface FormData {
  email: string;
  organizationId: string;
  roleId: string;
  teamId: string;
}

export function InviteUserDialog({
  open,
  onOpenChange,
  defaultOrganizationId,
}: Props) {
  const sendMutation = useSendInvitation();
  const [selectedOrgId, setSelectedOrgId] = useState(
    defaultOrganizationId ?? "",
  );

  const { data: orgsData } = useOrganizations({ page: 0, size: 200 });
  const { data: roles } = useRoles({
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
  } = useForm<FormData>({
    defaultValues: {
      email: "",
      organizationId: defaultOrganizationId ?? "",
      roleId: "",
      teamId: "",
    },
  });

  const organizationId = watch("organizationId");
  const roleId = watch("roleId");
  const teamId = watch("teamId");

  const selectedOrg = orgsData?.content.find(
    (o) => o.organizationId === organizationId,
  );
  const selectedRole = roles?.content.find((r) => r.roleId === roleId);
  const selectedTeam = teams?.find((t) => t.teamId === teamId);

  const doReset = () => {
    reset();
    setSelectedOrgId(defaultOrganizationId ?? "");
  };

  const onSubmit = async (data: FormData) => {
    sendMutation.mutate(
      {
        email: data.email.trim(),
        organizationId: data.organizationId,
        roleId: data.roleId || undefined,
        teamId: data.teamId || undefined,
      },
      {
        onSuccess: () => {
          toast.success(`Invitation sent to ${data.email}`);
          doReset();
          onOpenChange(false);
        },
        onError: (err: unknown) => {
          toast.error(
            (err as { response?: { data?: { message?: string } } })?.response
              ?.data?.message ?? "Failed to send invitation",
          );
        },
      },
    );
  };

  /* option lists for SearchableSelect — handles 25+ items cleanly */
  const orgOptions = (orgsData?.content ?? [])
    .filter((o) => !!o.organizationId)
    .map((o) => ({ value: o.organizationId, label: o.name, hint: o.slug }));

  const roleOptions = (roles?.content ?? [])
    .filter((r) => !!r.roleId)
    .map((r) => ({ value: r.roleId, label: r.displayName, hint: r.roleName }));

  const teamOptions = (teams ?? [])
    .filter((t) => !!t.teamId)
    .map((t) => ({ value: t.teamId, label: t.name, hint: t.description }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Invite User
            </DialogTitle>
            <DialogDescription>
              Send a magic-link invitation. The user will register (or join if
              they already exist) when they click it.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* email */}
            <div className="grid gap-1.5">
              <Label>
                Email Address <span className="text-destructive">*</span>
              </Label>
              <Input
                type="email"
                placeholder="user@example.com"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Valid email required",
                  },
                })}
              />
              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* organization — SearchableSelect so 25+ orgs is fine */}
            <div className="grid gap-1.5">
              <Label>
                Organization <span className="text-destructive">*</span>
              </Label>
              <SearchableSelect
                options={orgOptions}
                value={organizationId}
                onValueChange={(v) => {
                  setValue("organizationId", v);
                  setSelectedOrgId(v);
                  setValue("roleId", "");
                  setValue("teamId", "");
                }}
                placeholder="Search organizations…"
                emptyText="No organizations found"
              />
              {!organizationId && (
                <p className="text-xs text-destructive">
                  Organization is required
                </p>
              )}
            </div>

            {/* role — SearchableSelect, optional, only enabled once org selected */}
            <div className="grid gap-1.5">
              <Label>
                Pre-assign Role{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <SearchableSelect
                options={roleOptions}
                value={roleId}
                onValueChange={(v) => setValue("roleId", v)}
                placeholder={
                  selectedOrgId ? "Search roles…" : "Select an org first"
                }
                disabled={!selectedOrgId}
                emptyText="No roles in this organization"
              />
              <p className="text-xs text-muted-foreground">
                Assigned when the user accepts the invitation.
              </p>
            </div>

            {/* team */}
            <div className="grid gap-1.5">
              <Label>
                Pre-assign Team{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <SearchableSelect
                options={teamOptions}
                value={teamId}
                onValueChange={(v) => setValue("teamId", v)}
                placeholder={
                  selectedOrgId ? "Search teams…" : "Select an org first"
                }
                disabled={!selectedOrgId}
                emptyText="No teams in this organization"
              />
            </div>

            {/* confirmation summary — only shown once org is picked */}
            {organizationId && (
              <div className="rounded-lg border border-border bg-muted/40 p-3 space-y-1.5 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                  Invitation summary
                </p>
                <div className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="text-muted-foreground">Org:</span>
                  <span className="font-medium">
                    {selectedOrg?.name ?? organizationId}
                  </span>
                </div>
                {selectedRole && (
                  <div className="flex items-center gap-2">
                    <Shield className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground">Role:</span>
                    <Badge variant="secondary" className="text-xs">
                      {selectedRole.displayName}
                    </Badge>
                  </div>
                )}
                {selectedTeam && (
                  <div className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground">Team:</span>
                    <Badge variant="secondary" className="text-xs">
                      {selectedTeam.name}
                    </Badge>
                  </div>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                doReset();
                onOpenChange(false);
              }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                isSubmitting || sendMutation.isPending || !organizationId
              }
            >
              <Send className="h-4 w-4 mr-2" />
              {sendMutation.isPending ? "Sending…" : "Send Invitation"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
