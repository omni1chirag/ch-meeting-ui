"use client";

import { useState, useCallback, memo } from "react";
import { Search, Plus, Key, Pencil, Trash2, Tag } from "lucide-react";
import {
  usePermissions,
  useDeletePermission,
  usePermissionsPaginated,
} from "@/hooks/admin/use-permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Permission } from "@/types/admin.types";
import { CreatePermissionDialog } from "./_components/create-permissions-dialog";
import { EditPermissionDialog } from "./_components/edit-permissions-dialog";

// Common categories inferred from typical PBAC setups
const CATEGORIES = ["meeting", "analytics", "recording", "chat", "admin", "user", "team", "organization"];
const PAGE_SIZE = 20;

export default function PermissionsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [category, setCategory] = useState<string>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [editPerm, setEditPerm] = useState<Permission | null>(null);
  const [deletePermId, setDeletePermId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 300);
  const deleteMutation = useDeletePermission();

  const { data, isLoading } = usePermissionsPaginated({
    page,
    size: PAGE_SIZE,
    search: debouncedSearch || undefined,
    category: category !== "all" ? category : undefined,
    sort: "resource,asc",
  });

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearch(e.target.value);
      setPage(0);
    },
    []
  );

  const handleDelete = useCallback(() => {
    if (!deletePermId) return;
    deleteMutation.mutate(deletePermId, {
      onSuccess: () => setDeletePermId(null),
    });
  }, [deletePermId, deleteMutation]);

  const startIndex = page * PAGE_SIZE + 1;
  const endIndex = data ? Math.min((page + 1) * PAGE_SIZE, data.totalElements) : 0;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Permissions</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage the capability catalog — the building blocks of roles and policies
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Permission
        </Button>
      </div>

      {/* Filters */}
      <div className="border-b border-border bg-muted/30 px-6 py-3 flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by key, resource, or description..."
            value={search}
            onChange={handleSearchChange}
            className="pl-9"
          />
        </div>
        <Select value={category} onValueChange={(v) => { setCategory(v); setPage(0); }}>
          <SelectTrigger className="w-44">
            <Tag className="h-4 w-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto p-6">
        {isLoading ? (
          <PermTableSkeleton />
        ) : data?.content && data.content.length > 0 ? (
          <>
            <div className="rounded-lg border border-border bg-card">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="font-semibold">Permission Key</TableHead>
                    <TableHead className="font-semibold">Resource</TableHead>
                    <TableHead className="font-semibold">Action</TableHead>
                    <TableHead className="font-semibold">Target</TableHead>
                    <TableHead className="font-semibold">Category</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="w-[100px] font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.content.map((perm) => (
                    <PermissionRow
                      key={perm.permissionId}
                      permission={perm}
                      onEdit={() => setEditPerm(perm)}
                      onDelete={() => setDeletePermId(perm.permissionId)}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>

            {data.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Showing {startIndex} to {endIndex} of {data.totalElements} permissions
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>Previous</Button>
                  <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages - 1}>Next</Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Key className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-medium">
              {search || category !== "all" ? "No permissions found" : "No permissions yet"}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm">
              {search || category !== "all"
                ? "Try adjusting your search or filter."
                : "Create permissions to build your capability catalog."}
            </p>
            {!search && category === "all" && (
              <Button className="mt-4" size="sm" onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />New Permission
              </Button>
            )}
          </div>
        )}
      </div>

      <CreatePermissionDialog open={createOpen} onOpenChange={setCreateOpen} />

      {editPerm && (
        <EditPermissionDialog
          permission={editPerm}
          open={!!editPerm}
          onOpenChange={(open) => !open && setEditPerm(null)}
        />
      )}

      <AlertDialog open={!!deletePermId} onOpenChange={(o) => !o && setDeletePermId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deactivate Permission</AlertDialogTitle>
            <AlertDialogDescription>
              This will deactivate the permission. Roles that include it will lose this
              capability. This action can be undone by re-creating the permission.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Deactivate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

const PermissionRow = memo(function PermissionRow({
  permission,
  onEdit,
  onDelete,
}: {
  permission: Permission;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <TableRow className="hover:bg-muted/50">
      <TableCell className="font-mono text-xs">{permission.permissionKey}</TableCell>
      <TableCell>
        <Badge variant="outline" className="text-xs">{permission.resource}</Badge>
      </TableCell>
      <TableCell className="text-sm">{permission.action}</TableCell>
      <TableCell>
        {permission.target ? (
          <Badge variant="secondary" className="text-xs">{permission.target}</Badge>
        ) : (
          <span className="text-muted-foreground text-sm">—</span>
        )}
      </TableCell>
      <TableCell>
        {permission.category ? (
          <span className="text-xs text-muted-foreground">{permission.category}</span>
        ) : (
          <span className="text-muted-foreground text-sm">—</span>
        )}
      </TableCell>
      <TableCell>
        <Badge
          variant="outline"
          className={
            permission.active
              ? "bg-green-500/10 text-green-600 border-green-500/20 text-xs"
              : "bg-gray-500/10 text-gray-500 border-gray-500/20 text-xs"
          }
        >
          {permission.active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>
      <TableCell>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={onDelete}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
});

function PermTableSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Permission Key</TableHead>
            <TableHead>Resource</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Target</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 8 }).map((_, i) => (
            <TableRow key={i}>
              <TableCell><Skeleton className="h-4 w-40" /></TableCell>
              <TableCell><Skeleton className="h-5 w-20" /></TableCell>
              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
              <TableCell><Skeleton className="h-5 w-16" /></TableCell>
              <TableCell><Skeleton className="h-4 w-20" /></TableCell>
              <TableCell><Skeleton className="h-5 w-16" /></TableCell>
              <TableCell><Skeleton className="h-7 w-16" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}