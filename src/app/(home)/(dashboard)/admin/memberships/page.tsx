"use client";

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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useDeleteMembership,
  useMemberships,
} from "@/hooks/admin/use-membership";
import { useOrganizations } from "@/hooks/admin/use-organizations";
import { Membership } from "@/types/admin.types";
import {
  Building2,
  Pencil,
  Plus,
  Search,
  Shield,
  Trash2,
  UserCog,
  Users,
} from "lucide-react";
import { useCallback, useState } from "react";
import { CreateMembershipDialog } from "./_components/create-membership-dialog";
import { EditMembershipDialog } from "./_components/edit-membership-dialog";
import { useProfile } from "@/components/context/profile-provider";

const statusConfig: Record<string, { color: string; label: string }> = {
  ACTIVE: {
    color: "bg-green-500/10 text-green-600 border-green-500/20",
    label: "Active",
  },
  PENDING: {
    color: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    label: "Pending",
  },
  INACTIVE: {
    color: "bg-gray-500/10 text-gray-500 border-gray-500/20",
    label: "Inactive",
  },
};

export default function MembershipsPage() {
  const { orgId: activeOrgId } = useProfile();
  // Pre-seed with the user's active org so it loads immediately
  const [orgFilter, setOrgFilter] = useState<string>(activeOrgId ?? "");
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editMembership, setEditMembership] = useState<Membership | null>(null);
  const [deleteMembershipId, setDeleteMembershipId] = useState<string | null>(
    null,
  );

  const { data: orgsData } = useOrganizations({ page: 0, size: 100 });

  const { data: memberships, isLoading } = useMemberships({
    organizationId: orgFilter || undefined,
  });

  const deleteMutation = useDeleteMembership();

  const filteredMemberships = (memberships?.content ?? []).filter((m : Membership) => {
    if (!search) return true;
    const term = search.toLowerCase();
    // Search across resolved names first, fall back to IDs
    const userName = (m.userFullName ?? m.userEmail ?? m.userId).toLowerCase();
    return (
      userName.includes(term) ||
      (m.organizationName ?? m.organizationId).toLowerCase().includes(term) ||
      (m.teamName ?? m.teamId ?? "").toLowerCase().includes(term) ||
      (m.roleName ?? m.roleId ?? "").toLowerCase().includes(term)
    );
  });

  const handleDelete = useCallback(() => {
    if (!deleteMembershipId) return;
    deleteMutation.mutate(deleteMembershipId, {
      onSuccess: () => setDeleteMembershipId(null),
    });
  }, [deleteMembershipId, deleteMutation]);

  // Find org name for the currently selected filter
  const selectedOrgName =
    orgsData?.content.find((o) => o.organizationId === orgFilter)?.name ?? "";

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-border bg-card px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              Memberships
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage user-to-organization and user-to-team bindings
            </p>
          </div>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Membership
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="border-b border-border bg-muted/30 px-6 py-3 flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, team, or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          value={orgFilter || "all"}
          onValueChange={(v) => setOrgFilter(v === "all" ? "" : v)}
        >
          <SelectTrigger className="w-56">
            <Building2 className="h-4 w-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Select Organization" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Organizations</SelectItem>
            {orgsData?.content
              .filter((org) => !!org.organizationId)
              .map((org) => (
                <SelectItem key={org.organizationId} value={org.organizationId}>
                  {org.name}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {!orgFilter ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Building2 className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
            <h3 className="font-medium text-foreground mb-1">
              Select an Organization
            </h3>
            <p className="text-muted-foreground text-sm">
              Choose an organization to view its memberships
            </p>
          </div>
        ) : isLoading ? (
          <MembershipTableSkeleton />
        ) : filteredMemberships.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <UserCog className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
            <h3 className="font-medium text-foreground mb-1">
              {search ? "No memberships found" : "No memberships yet"}
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              {search
                ? `No memberships match "${search}"`
                : `Add users to ${selectedOrgName || "this organization"} to get started`}
            </p>
            {!search && (
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Membership
              </Button>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="font-semibold">User</TableHead>
                  <TableHead className="font-semibold">Organization</TableHead>
                  <TableHead className="font-semibold">Role</TableHead>
                  <TableHead className="font-semibold">Owner Type</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="w-[120px] font-semibold">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMemberships.map((membership) => (
                  <MembershipRow
                    key={membership.id}
                    membership={membership}
                    onEdit={() => setEditMembership(membership)}
                    onDelete={() => setDeleteMembershipId(membership.id)}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <CreateMembershipDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        defaultOrganizationId={orgFilter || undefined}
      />

      {editMembership && (
        <EditMembershipDialog
          membership={editMembership}
          open={!!editMembership}
          onOpenChange={(open) => !open && setEditMembership(null)}
        />
      )}

      <AlertDialog
        open={!!deleteMembershipId}
        onOpenChange={(open) => !open && setDeleteMembershipId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Membership</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this membership? The user will
              lose access to this organization and its resources.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function MembershipRow({
  membership,
  onEdit,
  onDelete,
}: {
  membership: Membership;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const statusCfg = statusConfig[membership.status] ?? {
    color: "",
    label: membership.status,
  };

  // Build display name from enriched fields (Phase 1.5 MembershipResponse enrichment)
  const displayName =
    membership.userFullName ??
    (membership.userEmail
      ? membership.userEmail.split("@")[0]
      : `User ${membership.userId.slice(0, 8)}…`);
  const subLabel = membership.userEmail ?? null;
  const initials = displayName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <TableRow className="hover:bg-muted/50">
      {/* User — shows real name+avatar, falls back gracefully */}
      <TableCell>
        <div className="flex items-center gap-2.5">
          <Avatar className="h-7 w-7 shrink-0">
            {membership.userAvatarUrl && (
              <AvatarImage src={membership.userAvatarUrl} alt={displayName} />
            )}
            <AvatarFallback className="text-[10px] font-semibold bg-primary/10 text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate max-w-[140px]">
              {displayName}
            </p>
            {subLabel && (
              <p className="text-xs text-muted-foreground truncate max-w-[140px]">
                {subLabel}
              </p>
            )}
          </div>
        </div>
      </TableCell>

      {/* Org name */}
      <TableCell>
        <div className="flex items-center gap-2">
          <Building2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <span className="text-sm truncate max-w-[140px]" title={membership.organizationName ?? membership.organizationId}>
            {membership.organizationName ?? `${membership.organizationId.slice(0, 8)}…`}
          </span>
        </div>
        {membership.teamName && (
          <div className="flex items-center gap-2 mt-0.5">
            <Users className="w-3 h-3 text-muted-foreground/60 shrink-0" />
            <span className="text-xs text-muted-foreground truncate max-w-[120px]">
              {membership.teamName}
            </span>
          </div>
        )}
      </TableCell>

      <TableCell>
        {membership.roleId ? (
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-muted-foreground shrink-0" />
            <span
              className="text-sm truncate max-w-[140px]"
              title={membership.roleName ?? membership.roleId}
            >
              {membership.roleName ?? `${membership.roleId.slice(0, 8)}…`}
            </span>
          </div>
        ) : (
          <span className="text-muted-foreground text-sm">—</span>
        )}
      </TableCell>

      <TableCell>
        <Badge variant="secondary" className="text-xs">
          {membership.ownerType}
        </Badge>
      </TableCell>

      <TableCell>
        <Badge variant="outline" className={statusCfg.color}>
          {statusCfg.label}
        </Badge>
      </TableCell>

      <TableCell>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onEdit}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

function MembershipTableSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>User</TableHead>
            <TableHead>Team</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Owner Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }).map((_, i) => (
            <TableRow key={i}>
              <TableCell>
                <Skeleton className="h-4 w-24" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-28" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-24" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-16" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-16" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-7 w-16" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}