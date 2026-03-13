
"use client";

import { useState, useCallback, memo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Shield,
  Users,
  Key,
  Pencil,
  Trash2,
  Settings,
} from "lucide-react";
import { useRoles, useDeleteRole } from "@/hooks/admin/use-roles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import type { Role } from "@/types/admin.types";
import { CreateRoleDialog } from "./_components/create-role-dialog";
import { EditRoleDialog } from "./_components/edit-role-dialog";
import { AssignPermissionsDialog } from "./_components/assign-permissions-dialog";
const PAGE_SIZE = 12;

export default function RolesPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [editRole, setEditRole] = useState<Role | null>(null);
  const [assignRole, setAssignRole] = useState<Role | null>(null);
  const [deleteRoleId, setDeleteRoleId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useRoles({
    page,
    size: PAGE_SIZE,
    search: debouncedSearch || undefined,
    sort: "displayName,asc",
  });

  const deleteMutation = useDeleteRole();

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearch(e.target.value);
      setPage(0);
    },
    []
  );

  const handlePreviousPage = useCallback(() => {
    setPage((p) => Math.max(0, p - 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setPage((p) => p + 1);
  }, []);

  const handleEdit = useCallback((role: Role) => {
    setEditRole(role);
  }, []);

  const handleAssignPermissions = useCallback((role: Role) => {
    setAssignRole(role);
  }, []);

  const handleDelete = useCallback(() => {
    if (!deleteRoleId) return;

    deleteMutation.mutate(deleteRoleId, {
      onSuccess: () => setDeleteRoleId(null),
    });
  }, [deleteRoleId, deleteMutation]);

  const startIndex = page * PAGE_SIZE + 1;
  const endIndex = data
    ? Math.min((page + 1) * PAGE_SIZE, data.totalElements)
    : 0;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Roles</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage roles and assign permissions
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Role
        </Button>
      </div>

      {/* Search Bar */}
      <div className="border-b border-border bg-muted/30 px-6 py-3">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search roles..."
            value={search}
            onChange={handleSearchChange}
            className="pl-9"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto scroll-area px-6 py-4">
        {isLoading ? (
          <LoadingSkeleton />
        ) : data?.content && data.content.length > 0 ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.content.map((role) => (
                <RoleCard
                  key={role.roleId}
                  role={role}
                  onEdit={handleEdit}
                  onAssignPermissions={handleAssignPermissions}
                  onDelete={(id) => setDeleteRoleId(id)}
                />
              ))}
            </div>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Showing {startIndex} to {endIndex} of {data.totalElements}{" "}
                  roles
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePreviousPage}
                    disabled={page === 0}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={page >= data.totalPages - 1}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <EmptyState search={search} onCreate={() => setCreateOpen(true)} />
        )}
      </div>

      {/* Dialogs */}
      <CreateRoleDialog open={createOpen} onOpenChange={setCreateOpen} />

      {editRole && (
        <EditRoleDialog
          role={editRole}
          open={!!editRole}
          onOpenChange={(open) => !open && setEditRole(null)}
        />
      )}

      {assignRole && (
        <AssignPermissionsDialog
          role={assignRole}
          open={!!assignRole}
          onOpenChange={(open) => !open && setAssignRole(null)}
        />
      )}

      <AlertDialog
        open={!!deleteRoleId}
        onOpenChange={(open) => !open && setDeleteRoleId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Role</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this role? All users with this
              role will lose their permissions. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// =============================================================================
// Components
// =============================================================================

interface RoleCardProps {
  role: Role;
  onEdit: (role: Role) => void;
  onAssignPermissions: (role: Role) => void;
  onDelete: (roleId: string) => void;
}

const RoleCard = memo(function RoleCard({
  role,
  onEdit,
  onAssignPermissions,
  onDelete,
}: RoleCardProps) {
  const handleEdit = useCallback(() => {
    onEdit(role);
  }, [onEdit, role]);

  const handleAssignPermissions = useCallback(() => {
    onAssignPermissions(role);
  }, [onAssignPermissions, role]);

  const handleDelete = useCallback(() => {
    onDelete(role.roleId);
  }, [onDelete, role.roleId]);

  return (
    <Card className="group transition-all hover:shadow-md hover:border-primary/50">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-foreground truncate">
                {role.displayName}
              </h3>
              <p className="text-xs text-muted-foreground truncate">
                {role.roleName}
              </p>
            </div>
          </div>
          {role.active && (
            <Badge variant="outline" className="text-xs">
              Active
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Key className="h-4 w-4" />
            <span>{role.permissionCount} permissions</span>
          </div>
        </div>

        {/* Preview Tags */}
        {role.previewPermissions && role.previewPermissions.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {role.previewPermissions.slice(0, 3).map((perm, idx) => (
              <Badge key={idx} variant="secondary" className="text-xs">
                {perm.split(":")[0]}
              </Badge>
            ))}
            {role.previewPermissions.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{role.previewPermissions.length - 3}
              </Badge>
            )}
          </div>
        )}

        {role.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
            {role.description}
          </p>
        )}

        <div className="flex gap-1">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs"
            onClick={handleAssignPermissions}
          >
            <Settings className="h-3 w-3 mr-1" />
            Permissions
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={handleEdit}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={handleDelete}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
});

function LoadingSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Card key={i}>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-16 w-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

interface EmptyStateProps {
  search: string;
  onCreate: () => void;
}

function EmptyState({ search, onCreate }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Shield className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="mt-4 text-lg font-medium text-foreground">
        {search ? "No roles found" : "No roles yet"}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-sm">
        {search
          ? `No roles match "${search}". Try a different search term.`
          : "Get started by creating your first role."}
      </p>
      {!search && (
        <Button className="mt-4" size="sm" onClick={onCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Create Role
        </Button>
      )}
    </div>
  );
}