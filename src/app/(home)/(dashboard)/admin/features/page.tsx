
"use client";

import { useState, useCallback, memo } from "react";
import { Search, Plus, Pencil, Trash2 } from "lucide-react";
import {
  usePermissionsGrouped,
  useDeletePermission,
} from "@/hooks/admin/use-permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
import type { Permission, CategoryGroup } from "@/types/admin.types";
import { CreatePermissionDialog } from "./_components/create-permission-dialog";
import { EditPermissionDialog } from "./_components/edit-permission-dialog";

export default function FeaturesPage() {
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editPermission, setEditPermission] = useState<Permission | null>(null);
  const [deletePermissionId, setDeletePermissionId] = useState<string | null>(
    null
  );

  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = usePermissionsGrouped({
    search: debouncedSearch || undefined,
    groupPage: 0,
    groupSize: 100,
  });

  const deleteMutation = useDeletePermission();

  const handleDelete = useCallback(() => {
    if (!deletePermissionId) return;

    deleteMutation.mutate(deletePermissionId, {
      onSuccess: () => setDeletePermissionId(null),
    });
  }, [deletePermissionId, deleteMutation]);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearch(e.target.value);
    },
    []
  );

  const handleDeleteClick = useCallback((permissionId: string) => {
    setDeletePermissionId(permissionId);
  }, []);

  const handleEditClick = useCallback((permission: Permission) => {
    setEditPermission(permission);
  }, []);

  const totalShowing =
    data?.groups.reduce((sum, g) => sum + g.permissions.length, 0) ?? 0;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Capability Catalog
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage permissions and feature access across your platform
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Permission
        </Button>
      </div>

      {/* Search Bar */}
      <div className="border-b border-border bg-muted/30 px-6 py-3">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search permissions..."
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
        ) : data?.groups && data.groups.length > 0 ? (
          <>
            <Accordion
              type="multiple"
              className="space-y-2"
              defaultValue={data.groups.map((g) => g.category)}
            >
              {data.groups.map((group) => (
                <CategoryAccordion
                  key={group.category}
                  group={group}
                  onDeleteClick={handleDeleteClick}
                  onEditClick={handleEditClick}
                />
              ))}
            </Accordion>

            {/* Footer */}
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Showing {totalShowing} of {data.total} permissions
              </span>
            </div>
          </>
        ) : (
          <EmptyState search={search} onCreate={() => setCreateOpen(true)} />
        )}
      </div>

      {/* Dialogs */}
      <CreatePermissionDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />

      {editPermission && (
        <EditPermissionDialog
          permission={editPermission}
          open={!!editPermission}
          onOpenChange={(open) => !open && setEditPermission(null)}
        />
      )}

      <AlertDialog
        open={!!deletePermissionId}
        onOpenChange={(open) => !open && setDeletePermissionId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Permission</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this permission? This action
              cannot be undone. Any roles using this permission will lose
              access.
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
interface CategoryAccordionProps {
  group: CategoryGroup;
  onDeleteClick: (permissionId: string) => void;
  onEditClick: (permission: Permission) => void;
}

const CategoryAccordion = memo(function CategoryAccordion({
  group,
  onDeleteClick,
  onEditClick,
}: CategoryAccordionProps) {
  return (
    <AccordionItem
      value={group.category}
      className="rounded-lg border border-border bg-card"
    >
      <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-muted/50">
        <div className="flex items-center gap-3 flex-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
            <span className="text-primary text-sm font-medium">
              {group.category.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-1">
            <span className="font-medium text-foreground">
              {group.displayName}
            </span>
            <Badge variant="secondary" className="text-xs">
              {group.count}
            </Badge>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-4 pb-3 pt-1">
        <div className="space-y-1">
          {group.permissions.map((permission) => (
            <PermissionRow
              key={permission.permissionId}
              permission={permission}
              onDelete={onDeleteClick}
              onEdit={onEditClick}
            />
          ))}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
});

interface PermissionRowProps {
  permission: Permission;
  onDelete: (permissionId: string) => void;
  onEdit: (permission: Permission) => void;
}

const PermissionRow = memo(function PermissionRow({
  permission,
  onDelete,
  onEdit,
}: PermissionRowProps) {
  const handleDelete = useCallback(() => {
    onDelete(permission.permissionId);
  }, [onDelete, permission.permissionId]);

  const handleEdit = useCallback(() => {
    onEdit(permission);
  }, [onEdit, permission]);

  return (
    <div className="group flex items-center gap-3 rounded-md px-3 py-2.5 hover:bg-muted/50 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <code className="text-sm font-mono text-foreground">
            {permission.permissionKey}
          </code>
          <Badge variant="outline" className="text-xs">
            {permission.target}
          </Badge>
          {permission.condition && (
            <Badge variant="secondary" className="text-xs">
              {permission.condition}
            </Badge>
          )}
        </div>
        {permission.description && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
            {permission.description}
          </p>
        )}
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={handleEdit}
          aria-label="Edit permission"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive hover:text-destructive"
          onClick={handleDelete}
          aria-label="Delete permission"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
});

function LoadingSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-md" />
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-5 w-12" />
          </div>
        </div>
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
        <Search className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="mt-4 text-lg font-medium text-foreground">
        {search ? "No permissions found" : "No permissions yet"}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-sm">
        {search
          ? `No permissions match "${search}". Try a different search term.`
          : "Get started by creating your first permission."}
      </p>
      {!search && (
        <Button className="mt-4" size="sm" onClick={onCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Create Permission
        </Button>
      )}
    </div>
  );
}