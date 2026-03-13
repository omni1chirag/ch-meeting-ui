"use client";

import { useState } from "react";
import { UserPlus, Trash2, Shield, Users2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useRoles } from "@/hooks/admin/use-roles";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Membership, Team, UserSearchResult } from "@/types/admin.types";
import {
  useCreateMembership,
  useDeleteMembership,
  useMemberships,
  useUpdateMembershipRole,
} from "@/hooks/admin/use-membership";
import { UserSearchCombobox } from "../../users/_components/search-user-combobox";

interface Props {
  team: Team;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ManageTeamMembersDialog({ team, open, onOpenChange }: Props) {
  const { data: memberships, isLoading } = useMemberships({
    teamId: team.teamId,
  });
  const deleteMutation = useDeleteMembership();
  const createMutation = useCreateMembership();
  const updateRole = useUpdateMembershipRole();
  const { data: roles } = useRoles({
    page: 0,
    size: 100,
    organizationId: team.organizationId,
  });

  const [removeId, setRemoveId] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserSearchResult | null>(null);
  const [addRoleId, setAddRoleId] = useState("");

  const handleAdd = () => {
    if (!selectedUserId) return;
    createMutation.mutate(
      {
        userId: selectedUserId,
        organizationId: team.organizationId,
        teamId: team.teamId,
        roleId: addRoleId && addRoleId !== "none" ? addRoleId : undefined,
      },
      {
        onSuccess: () => {
          toast.success(
            `${selectedUser ? `${selectedUser.firstName} ${selectedUser.lastName}` : "User"} added to ${team.name}`,
          );
          setSelectedUserId("");
          setSelectedUser(null);
          setAddRoleId("");
        },
        onError: () => toast.error("Failed to add member"),
      },
    );
  };

  const handleRemove = () => {
    if (!removeId) return;
    deleteMutation.mutate(removeId, {
      onSuccess: () => {
        toast.success("Member removed from team");
        setRemoveId(null);
      },
      onError: () => toast.error("Failed to remove member"),
    });
  };

  const memberCount = memberships?.content.length ?? 0;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[520px] gap-0 p-0 overflow-hidden">
          {/* Header */}
          <DialogHeader className="px-6 pt-5 pb-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Users2 className="h-4 w-4 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-base">{team.name}</DialogTitle>
                <DialogDescription className="text-xs mt-0.5">
                  {memberCount} member{memberCount !== 1 ? "s" : ""} · Manage
                  team access and roles
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {/* Add member section */}
          <div className="px-6 py-4 bg-muted/30 border-b border-border space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Add Member
            </p>
            <div className="space-y-2">
              {/* User search combobox — search by name/email */}
              <UserSearchCombobox
                value={selectedUserId}
                onChange={(userId, user) => {
                  setSelectedUserId(userId);
                  setSelectedUser(user);
                }}
                placeholder="Search by name or email…"
              />

              <div className="flex gap-2">
                {/* Role picker */}
                <Select value={addRoleId} onValueChange={setAddRoleId}>
                  <SelectTrigger className="flex-1 h-9 text-sm">
                    <Shield className="h-3.5 w-3.5 mr-1.5 text-muted-foreground shrink-0" />
                    <SelectValue placeholder="Assign role (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No role</SelectItem>
                    {roles?.content
                      .filter((r) => !!r.roleId)
                      .map((r) => (
                        <SelectItem key={r.roleId} value={r.roleId}>
                          {r.displayName}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>

                <Button
                  size="sm"
                  onClick={handleAdd}
                  disabled={!selectedUserId || createMutation.isPending}
                  className="h-9 gap-1.5"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Add
                </Button>
              </div>
            </div>
          </div>

          {/* Members list */}
          <div className="px-6 py-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Current Members
            </p>

            <div className="max-h-64 overflow-y-auto space-y-1.5 -mx-1 px-1">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full rounded-lg" />
                ))
              ) : memberships && memberships.content.length > 0 ? (
                memberships.content.map((m) => (
                  <MemberRow
                    key={m.id}
                    membership={m}
                    roles={roles?.content ?? []}
                    onRemove={() => setRemoveId(m.id)}
                    onRoleChange={(roleId) =>
                      updateRole.mutate(
                        { membershipId: m.id, roleId },
                        {
                          onSuccess: () => toast.success("Role updated"),
                          onError: () => toast.error("Failed to update role"),
                        },
                      )
                    }
                  />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <Users2 className="h-8 w-8 mb-2 opacity-30" />
                  <p className="text-sm">No members yet</p>
                  <p className="text-xs mt-0.5 opacity-70">
                    Use the form above to add the first member
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer spacing */}
          <div className="h-4" />
        </DialogContent>
      </Dialog>

      {/* Confirm removal */}
      <AlertDialog
        open={!!removeId}
        onOpenChange={(o) => !o && setRemoveId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove from team?</AlertDialogTitle>
            <AlertDialogDescription>
              This user will be removed from{" "}
              <strong>{team.name}</strong> but will keep their organization
              membership. You can re-add them anytime.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemove}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Member row
// ─────────────────────────────────────────────────────────────────────────────

function MemberRow({
  membership,
  roles,
  onRemove,
  onRoleChange,
}: {
  membership: Membership;
  roles: { roleId: string; displayName: string }[];
  onRemove: () => void;
  onRoleChange: (roleId: string) => void;
}) {
  const initials = membership.userFullName
    ? membership.userFullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-border bg-card hover:bg-muted/30 transition-colors">
      {/* Avatar */}
      <Avatar className="h-8 w-8 shrink-0">
        {membership.userAvatarUrl && (
          <AvatarImage src={membership.userAvatarUrl} alt={membership.userFullName ?? ""} />
        )}
        <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
          {initials}
        </AvatarFallback>
      </Avatar>

      {/* Identity */}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground truncate leading-tight">
          {membership.userFullName ?? membership.userEmail ?? "—"}
        </p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <Badge
            variant="outline"
            className={
              membership.status === "ACTIVE"
                ? "h-4 text-[10px] px-1 bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                : "h-4 text-[10px] px-1 bg-muted text-muted-foreground"
            }
          >
            {membership.status}
          </Badge>
        </div>
      </div>

      {/* Role selector */}
      <Select
        value={membership.roleId ?? "none"}
        onValueChange={onRoleChange}
      >
        <SelectTrigger className="h-7 w-32 text-xs border-dashed">
          <SelectValue placeholder="No role" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none" className="text-xs">
            No role
          </SelectItem>
          {roles
            .filter((r) => !!r.roleId)
            .map((r) => (
              <SelectItem key={r.roleId} value={r.roleId} className="text-xs">
                {r.displayName}
              </SelectItem>
            ))}
        </SelectContent>
      </Select>

      {/* Remove */}
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
        onClick={onRemove}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
