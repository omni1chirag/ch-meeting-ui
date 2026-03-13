"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { useRoles } from "@/hooks/admin/use-roles";
import { useTeamsList } from "@/hooks/admin/use-teams";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Membership } from "@/types/admin.types";
import {
  useUpdateMembershipRole,
  useUpdateMembershipStatus,
  useUpdateMembershipTeam,
} from "@/hooks/admin/use-membership";

interface EditMembershipDialogProps {
  membership: Membership;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FormData {
  status: string;
  roleId?: string;
  teamId?: string;
}

export function EditMembershipDialog({
  membership,
  open,
  onOpenChange,
}: EditMembershipDialogProps) {
  const updateStatus = useUpdateMembershipStatus();
  const updateRole = useUpdateMembershipRole();
  const updateTeam = useUpdateMembershipTeam();

  const { data: roles } = useRoles({
    page: 0,
    size: 100,
    organizationId: membership.organizationId,
  });

  const { data: teams } = useTeamsList(membership.organizationId);

  const {
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      status: membership.status,
      roleId: membership.roleId ?? "",
      teamId: membership.teamId ?? "",
    },
  });

  /**
   * Reset when a different membership is opened.
   */
  useEffect(() => {
    reset({
      status: membership.status,
      roleId: membership.roleId ?? "",
      teamId: membership.teamId ?? "",
    });
  }, [membership, reset]);

  const status = watch("status");
  const roleId = watch("roleId");
  const teamId = watch("teamId");

  const onSubmit = async (values: FormData) => {
    const ops: Promise<unknown>[] = [];

    if (values.status !== membership.status) {
      ops.push(
        updateStatus.mutateAsync({
          membershipId: membership.id,
          status: values.status,
        }),
      );
    }

    if (values.roleId !== (membership.roleId ?? "")) {
      ops.push(
        updateRole.mutateAsync({
          membershipId: membership.id,
          roleId: values.roleId || "",
        }),
      );
    }

    if (values.teamId !== (membership.teamId ?? "")) {
      ops.push(
        updateTeam.mutateAsync({
          membershipId: membership.id,
          teamId: values.teamId || "",
        }),
      );
    }

    try {
      await Promise.all(ops);
      toast.success("Membership updated");
      onOpenChange(false);
    } catch {
      toast.error("Failed to update membership");
    }
  };

  const isPending =
    updateStatus.isPending ||
    updateRole.isPending ||
    updateTeam.isPending ||
    isSubmitting;

  const handleCancel = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Edit Membership</DialogTitle>
            <DialogDescription>
              Update the status, role, or team assignment for this membership.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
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

            {/* Role */}
            <div className="grid gap-2">
              <Label>
                Role{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Select
                value={roleId ?? "none"}
                onValueChange={(value) =>
                  setValue("roleId", value === "none" ? "" : value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="No role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No role</SelectItem>
                  {roles?.content.map((role) => (
                    <SelectItem key={role.roleId} value={role.roleId}>
                      {role.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Team */}
            <div className="grid gap-2">
              <Label>
                Team{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Select
                value={teamId ?? "none"}
                onValueChange={(value) =>
                  setValue("teamId", value === "none" ? "" : value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="No team" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No team</SelectItem>
                  {teams?.map((team) => (
                    <SelectItem key={team.teamId} value={team.teamId}>
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isPending}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
