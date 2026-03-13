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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateMembership } from "@/hooks/admin/use-membership";
import { useOrganizations } from "@/hooks/admin/use-organizations";
import { useRoles } from "@/hooks/admin/use-roles";
import { useTeamsList } from "@/hooks/admin/use-teams";
import { UserSearchResult } from "@/types/admin.types";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { UserSearchCombobox } from "../../users/_components/search-user-combobox";

interface CreateMembershipDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultOrganizationId?: string;
}

interface FormData {
  userId: string;
  organizationId: string;
  teamId?: string;
  roleId?: string;
  status: string;
  ownerType?: string;
}

export function CreateMembershipDialog({
  open,
  onOpenChange,
  defaultOrganizationId,
}: CreateMembershipDialogProps) {
  const createMutation = useCreateMembership();
  const { data: orgsData } = useOrganizations({ page: 0, size: 100 });

  const [selectedOrgId, setSelectedOrgId] = useState(
    defaultOrganizationId ?? "",
  );
  const [selectedUser, setSelectedUser] = useState<UserSearchResult | null>(
    null,
  );

  const { data: roles } = useRoles({
    page: 0,
    size: 100,
    organizationId: selectedOrgId || undefined,
  });

  const { data: teams } = useTeamsList(selectedOrgId || undefined);

  const {
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      userId: "",
      organizationId: defaultOrganizationId ?? "",
      teamId: "",
      roleId: "",
      status: "ACTIVE",
    },
  });

  const organizationId = watch("organizationId");
  const roleId = watch("roleId");
  const teamId = watch("teamId");
  const status = watch("status");
  const userId = watch("userId");

  const handleReset = () => {
    reset();
    setSelectedOrgId(defaultOrganizationId ?? "");
    setSelectedUser(null);
  };

  const onSubmit = async (data: FormData) => {
    if (!data.userId) {
      toast.error("Please select a user");
      return;
    }
    if (!data.organizationId) {
      toast.error("Please select an organization");
      return;
    }

    createMutation.mutate(
      {
        userId: data.userId,
        organizationId: data.organizationId,
        teamId: data.teamId || undefined,
        roleId: data.roleId || undefined,
        status: data.status,
        ownerType: data.ownerType,
      },
      {
        onSuccess: () => {
          toast.success("Membership created");
          handleReset();
          onOpenChange(false);
        },
        onError: () => {
          toast.error("Failed to create membership");
        },
      },
    );
  };

  const handleCancel = () => {
    handleReset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Add Membership</DialogTitle>
            <DialogDescription>
              Assign a user to an organization, with an optional team and role.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* User — search combobox instead of raw UUID input */}
            <div className="grid gap-2">
              <Label>
                User <span className="text-destructive">*</span>
              </Label>
              <UserSearchCombobox
                value={userId}
                onChange={(id, user) => {
                  setValue("userId", id);
                  setSelectedUser(user);
                }}
                placeholder="Search by name or email..."
              />
              {!userId && isSubmitting && (
                <p className="text-xs text-destructive">User is required</p>
              )}
            </div>

            {/* Organization */}
            <div className="grid gap-2">
              <Label>
                Organization <span className="text-destructive">*</span>
              </Label>
              <Select
                value={organizationId || "none-org"}
                onValueChange={(value) => {
                  const v = value === "none-org" ? "" : value;
                  setValue("organizationId", v);
                  setSelectedOrgId(v);
                  setValue("roleId", "");
                  setValue("teamId", "");
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select organization..." />
                </SelectTrigger>
                <SelectContent>
                  {orgsData?.content
                    .filter((org) => !!org.organizationId)
                    .map((org) => (
                      <SelectItem
                        key={org.organizationId}
                        value={org.organizationId}
                      >
                        {org.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {!organizationId && isSubmitting && (
                <p className="text-xs text-destructive">
                  Organization is required
                </p>
              )}
            </div>

            {/* Owner Type */}
            <div className="grid gap-2">
              <Label>
                Owner Type{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Select
                value={watch("ownerType") || "USER"}
                onValueChange={(value) => setValue("ownerType", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="User" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">User</SelectItem>
                  <SelectItem value="TEAM">Team</SelectItem>
                  <SelectItem value="ORG">Organization</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/*  */}
            {/* Role + Team */}
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label>
                  Role{" "}
                  <span className="text-muted-foreground text-xs">
                    (optional)
                  </span>
                </Label>
                <Select
                  value={roleId || "none"}
                  onValueChange={(value) =>
                    setValue("roleId", value === "none" ? "" : value)
                  }
                  disabled={!selectedOrgId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="No role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No role</SelectItem>
                    {roles?.content
                      .filter((role) => !!role.roleId)
                      .map((role) => (
                        <SelectItem key={role.roleId} value={role.roleId}>
                          {role.displayName}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>
                  Team{" "}
                  <span className="text-muted-foreground text-xs">
                    (optional)
                  </span>
                </Label>
                <Select
                  value={teamId || "none"}
                  onValueChange={(value) =>
                    setValue("teamId", value === "none" ? "" : value)
                  }
                  disabled={!selectedOrgId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="No team" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No team</SelectItem>
                    {teams
                      ?.filter((team) => !!team.teamId)
                      .map((team) => (
                        <SelectItem key={team.teamId} value={team.teamId}>
                          {team.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Status */}
            <div className="grid gap-2">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(value) => setValue("status", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                isSubmitting ||
                createMutation.isPending ||
                !userId ||
                !organizationId
              }
            >
              {createMutation.isPending ? "Creating..." : "Create Membership"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
