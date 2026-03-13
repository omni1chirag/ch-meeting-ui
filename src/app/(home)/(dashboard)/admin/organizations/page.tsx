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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useDeleteOrganization,
  useOrganizations,
} from "@/hooks/admin/use-organizations";
import { useDebounce } from "@/hooks/use-debounce";
import type { Organization, PlanType } from "@/types/admin.types";
import {
  Building2,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Send,
  Settings2,
  Shield,
  Trash2,
  Users,
  Users2
} from "lucide-react";
import { useRouter } from "next/navigation";
import { memo, useCallback, useState } from "react";
import { InviteUserDialog } from "../users/_components/invite-user-dialog";
import { CreateOrganizationDialog } from "./_components/create-organization-dialog";
import { EditOrganizationDialog } from "./_components/edit-organization-dialog";
import { OrganizationPreferencesDialog } from "../_components/organization-preferences-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PLAN_COLORS: Record<PlanType, string> = {
  FREE: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  PRO: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  BUSINESS:
    "bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300",
  ENTERPRISE:
    "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
};

const PAGE_SIZE = 12;

export default function OrganizationsPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOrg, setEditOrg] = useState<Organization | null>(null);
  const [deleteOrgId, setDeleteOrgId] = useState<string | null>(null);
  const [inviteOrgId, setInviteOrgId] = useState<string | null>(null);
  const [prefOrg, setPrefOrg] = useState<Organization | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useOrganizations({
    page,
    size: PAGE_SIZE,
    search: debouncedSearch || undefined,
    sort: "name,asc",
  });

  const deleteMutation = useDeleteOrganization();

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

  const handleViewTeams = useCallback(
    (orgId: string) => {
      router.push(`/admin/teams?organizationId=${orgId}`);
    },
    [router]
  );

  const handleViewMembers = useCallback(
    (orgId: string) => {
      router.push(`/admin/memberships?organizationId=${orgId}`);
    },
    [router]
  );

  const handleViewUsers = useCallback(
    (orgId: string) => {
      router.push(`/admin/users?organizationId=${orgId}`);
    },
    [router]
  );

  const handleEdit = useCallback((org: Organization) => {
    setEditOrg(org);
  }, []);

  const handleDelete = useCallback(() => {
    if (!deleteOrgId) return;
    deleteMutation.mutate(deleteOrgId, {
      onSuccess: () => setDeleteOrgId(null),
    });
  }, [deleteOrgId, deleteMutation]);

  const startIndex = page * PAGE_SIZE + 1;
  const endIndex = data
    ? Math.min((page + 1) * PAGE_SIZE, data.totalElements)
    : 0;

  const hasContent = data?.content && data.content.length > 0;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Organizations
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage organizations and their subscription plans
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Organization
        </Button>
      </div>

      {/* Search Bar */}
      <div className="border-b border-border bg-muted/30 px-6 py-3">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search organizations..."
            value={search}
            onChange={handleSearchChange}
            className="pl-9"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto scroll-area px-6 py-4">
        {isLoading && <LoadingSkeleton />}

        {!isLoading && hasContent && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.content.map((org) => (
                <OrganizationCard
                  key={org.organizationId}
                  organization={org}
                  onViewTeams={handleViewTeams}
                  onViewMembers={handleViewMembers}
                  onViewUsers={handleViewUsers}
                  onInvite={(id) => setInviteOrgId(id)}
                  onEdit={handleEdit}
                  onDelete={(id) => setDeleteOrgId(id)}
                  onOpenPreferences={(org) => setPrefOrg(org)}
                />
              ))}
            </div>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Showing {startIndex} to {endIndex} of {data.totalElements}{" "}
                  organizations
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
        )}

        {!isLoading && !hasContent && (
          <EmptyState search={search} onCreate={() => setCreateOpen(true)} />
        )}
      </div>

      {/* Dialogs */}
      <CreateOrganizationDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />

      {editOrg && (
        <EditOrganizationDialog
          organization={editOrg}
          open={!!editOrg}
          onOpenChange={(open) => !open && setEditOrg(null)}
        />
      )}

      {/* Invite to specific org */}
      <InviteUserDialog
        open={!!inviteOrgId}
        onOpenChange={(open: boolean) => !open && setInviteOrgId(null)}
        defaultOrganizationId={inviteOrgId ?? undefined}
      />
      {prefOrg && (
        <OrganizationPreferencesDialog
          organization={prefOrg}
          open={!!prefOrg}
          onOpenChange={(open) => !open && setPrefOrg(null)}
        />
      )}

      <AlertDialog
        open={!!deleteOrgId}
        onOpenChange={(open) => !open && setDeleteOrgId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Organization</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this organization? This will also
              delete all associated teams, roles, and memberships. This action
              cannot be undone.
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

interface OrganizationCardProps {
  organization: Organization;
  onViewTeams: (orgId: string) => void;
  onViewMembers: (orgId: string) => void;
  onViewUsers: (orgId: string) => void;
  onInvite: (orgId: string) => void;
  onEdit: (org: Organization) => void;
  onDelete: (orgId: string) => void;
  onOpenPreferences: (org: Organization) => void;
}

const OrganizationCard = memo(function OrganizationCard({
  organization,
  onViewTeams,
  onViewMembers,
  onViewUsers,
  onInvite,
  onEdit,
  onDelete,
  onOpenPreferences,
}: OrganizationCardProps) {
  const handleViewTeams = useCallback(
    () => onViewTeams(organization.organizationId),
    [onViewTeams, organization.organizationId]
  );
  const handleViewMembers = useCallback(
    () => onViewMembers(organization.organizationId),
    [onViewMembers, organization.organizationId]
  );
  const handleViewUsers = useCallback(
    () => onViewUsers(organization.organizationId),
    [onViewUsers, organization.organizationId]
  );
  const handleInvite = useCallback(
    () => onInvite(organization.organizationId),
    [onInvite, organization.organizationId]
  );
  const handleEdit = useCallback(
    () => onEdit(organization),
    [onEdit, organization]
  );
  const handleDelete = useCallback(
    () => onDelete(organization.organizationId),
    [onDelete, organization.organizationId]
  );

  const actions = [
    {
      label: "Invite",
      icon: Send,
      onClick: handleInvite,
      title: "Invite user to this org",
    },
    {
      label: "Preferences",
      icon: Settings2,
      onClick: () => onOpenPreferences(organization),
    },
    {
      label: "Edit",
      icon: Pencil,
      onClick: handleEdit,
    },
    {
      label: "Delete",
      icon: Trash2,
      onClick: handleDelete,
      isDestructive: true,
    },
  ];

  const visibleActions = actions.slice(0, 2);
  const hiddenActions = actions.slice(2);

  return (
    <Card className="group transition-all hover:shadow-md hover:border-primary/50">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-foreground truncate">
                {organization.name}
              </h3>
              <p className="text-xs text-muted-foreground truncate">
                {organization.slug}
              </p>
            </div>
          </div>
          <Badge className={PLAN_COLORS[organization.planType]}>
            {organization.planType}
          </Badge>
        </div>

        {/* Quick actions */}
        <div className="flex gap-1 mt-2">
          {visibleActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Button
                key={index}
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={action.onClick}
                title={action.title}
              >
                <Icon className="h-3 w-3 mr-1" />
                {action.label}
              </Button>
            );
          })}

          {hiddenActions.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0 ml-1">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {hiddenActions.map((action, index) => {
                  const Icon = action.icon;
                  return (
                    <DropdownMenuItem
                      key={index}
                      onClick={action.onClick}
                      variant={action.isDestructive ? "destructive" : "default"}
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {action.label}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-3">
          <button
            className="flex flex-col items-center rounded-md bg-muted/50 px-2 py-2 hover:bg-muted cursor-pointer transition-colors"
            onClick={handleViewUsers}
            title="View users"
          >
            <Users className="h-4 w-4 text-muted-foreground mb-1" />
            <span className="text-sm font-semibold text-foreground">{organization.userCount}</span>
            <span className="text-[10px] text-muted-foreground">Users</span>
          </button>
          <button
            className="flex flex-col items-center rounded-md bg-muted/50 px-2 py-2 hover:bg-muted cursor-pointer transition-colors"
            onClick={handleViewTeams}
            title="View teams"
          >
            <Users2 className="h-4 w-4 text-muted-foreground mb-1" />
            <span className="text-sm font-semibold text-foreground">{organization.teamCount}</span>
            <span className="text-[10px] text-muted-foreground">Teams</span>
          </button>
          <div className="flex flex-col items-center rounded-md bg-muted/50 px-2 py-2">
            <Shield className="h-4 w-4 text-muted-foreground mb-1" />
            <span className="text-sm font-semibold text-foreground">{organization.roleCount}</span>
            <span className="text-[10px] text-muted-foreground">Roles</span>
          </div>
        </div>
        {organization.description && (
          <p className="mt-3 text-xs text-muted-foreground line-clamp-2">
            {organization.description}
          </p>
        )}
        <div className="flex gap-2 mt-3">
          <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={handleViewTeams}>
            <Users2 className="h-3.5 w-3.5 mr-1" />
            Teams
          </Button>
          <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={handleViewMembers}>
            <Users className="h-3.5 w-3.5 mr-1" />
            Members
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
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map((_, j) => (
                <Skeleton key={j} className="h-16 rounded-md" />
              ))}
            </div>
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
        <Building2 className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="mt-4 text-lg font-medium text-foreground">
        {search ? "No organizations found" : "No organizations yet"}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-sm">
        {search
          ? `No organizations match "${search}". Try a different search term.`
          : "Get started by adding your first organization."}
      </p>
      {!search && (
        <Button className="mt-4" size="sm" onClick={onCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Add Organization
        </Button>
      )}
    </div>
  );
}