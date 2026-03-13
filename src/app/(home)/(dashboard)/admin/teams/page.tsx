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
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useOrganizations } from "@/hooks/admin/use-organizations";
import { TeamType, useTeamTypes } from "@/hooks/admin/use-team-types";
import { useDeleteTeam, useTeams } from "@/hooks/admin/use-teams";
import { useDebounce } from "@/hooks/use-debounce";
import { Team } from "@/types/admin.types";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  GitBranch,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  Users2,
  XCircle,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import React, { memo, useCallback, useMemo, useState } from "react";
import { CreateTeamDialog } from "./_components/create-team-dialog";
import { EditTeamDialog } from "./_components/edit-team-dialog";
import { ManageTeamMembersDialog } from "./_components/manage-team-members";
import { resolveTypeIcon } from "./_components/team-type-selector";

// Safe helper: renders a Lucide icon component without assigning it as a
// variable used in JSX tag position (which causes "component created during render").
function renderIcon(Icon: React.ElementType, className: string) {
  return React.createElement(Icon, { className });
}

const PAGE_SIZE = 12;

// Per-typeKey accent colours — used consistently on card badges
const TYPE_ACCENT: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  ENGINEERING: {
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/25",
  },
  PRODUCT: {
    bg: "bg-indigo-500/10",
    text: "text-indigo-400",
    border: "border-indigo-500/25",
  },
  DESIGN: {
    bg: "bg-pink-500/10",
    text: "text-pink-400",
    border: "border-pink-500/25",
  },
  MARKETING: {
    bg: "bg-orange-500/10",
    text: "text-orange-400",
    border: "border-orange-500/25",
  },
  SALES: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    border: "border-emerald-500/25",
  },
  FINANCE: {
    bg: "bg-yellow-500/10",
    text: "text-yellow-400",
    border: "border-yellow-500/25",
  },
  HR: {
    bg: "bg-rose-500/10",
    text: "text-rose-400",
    border: "border-rose-500/25",
  },
  HUMAN_RESOURCES: {
    bg: "bg-rose-500/10",
    text: "text-rose-400",
    border: "border-rose-500/25",
  },
  OPERATIONS: {
    bg: "bg-cyan-500/10",
    text: "text-cyan-400",
    border: "border-cyan-500/25",
  },
  LEGAL: {
    bg: "bg-slate-500/10",
    text: "text-slate-400",
    border: "border-slate-500/25",
  },
  EXECUTIVE: {
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/25",
  },
  SECURITY: {
    bg: "bg-red-500/10",
    text: "text-red-400",
    border: "border-red-500/25",
  },
  SUPPORT: {
    bg: "bg-teal-500/10",
    text: "text-teal-400",
    border: "border-teal-500/25",
  },
  INFRASTRUCTURE: {
    bg: "bg-violet-500/10",
    text: "text-violet-400",
    border: "border-violet-500/25",
  },
  DATA_ANALYTICS: {
    bg: "bg-sky-500/10",
    text: "text-sky-400",
    border: "border-sky-500/25",
  },
  RESEARCH: {
    bg: "bg-fuchsia-500/10",
    text: "text-fuchsia-400",
    border: "border-fuchsia-500/25",
  },
};

const FALLBACK_ACCENT = {
  bg: "bg-primary/10",
  text: "text-primary",
  border: "border-primary/20",
};

function accentFor(typeKey?: string | null) {
  if (!typeKey) return FALLBACK_ACCENT;
  const key = typeKey.toUpperCase().replace(/[\s\-&\/]/g, "_");
  return TYPE_ACCENT[key] ?? FALLBACK_ACCENT;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function TeamsPage() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [orgFilter, setOrgFilter] = useState<string>(
    searchParams.get("organizationId") ?? "all",
  );
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [editTeam, setEditTeam] = useState<Team | null>(null);
  const [membersTeam, setMembersTeam] = useState<Team | null>(null);
  const [deleteTeamId, setDeleteTeamId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 300);
  const { data: orgsData } = useOrganizations({ page: 0, size: 100 });

  // For type filter: when an org is selected use that org's types.
  // When "all" selected, use the first org's types to at least surface system types
  // (system types are the same across all orgs).
  const typeFilterOrgId =
    orgFilter !== "all" ? orgFilter : orgsData?.content?.[0]?.organizationId;

  const { data: filterTypes } = useTeamTypes(typeFilterOrgId);

  // System types only shown in filter (they're the same globally)
  const filterTypeOptions = useMemo(
    () => filterTypes?.filter((t) => t.active) ?? [],
    [filterTypes],
  );

  const { data, isLoading } = useTeams({
    page,
    size: PAGE_SIZE,
    search: debouncedSearch || undefined,
    organizationId: orgFilter !== "all" ? orgFilter : undefined,
    teamType: typeFilter !== "all" ? typeFilter : undefined,
    sort: "name,asc",
  });

  const deleteMutation = useDeleteTeam();

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearch(e.target.value);
      setPage(0);
    },
    [],
  );

  const handleDelete = useCallback(() => {
    if (!deleteTeamId) return;
    deleteMutation.mutate(deleteTeamId, {
      onSuccess: () => setDeleteTeamId(null),
    });
  }, [deleteTeamId, deleteMutation]);

  // typeKey → TeamType lookup for card badge resolution
  const typeMap = useMemo(
    () =>
      new Map<string, TeamType>(filterTypes?.map((t) => [t.typeKey, t]) ?? []),
    [filterTypes],
  );

  const startIndex = page * PAGE_SIZE + 1;
  const endIndex = data
    ? Math.min((page + 1) * PAGE_SIZE, data.totalElements)
    : 0;

  const handleOrgChange = (v: string) => {
    setOrgFilter(v);
    setTypeFilter("all");
    setPage(0);
  };

  return (
    <TooltipProvider>
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Teams</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage teams and their members across organizations
            </p>
          </div>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Team
          </Button>
        </div>

        {/* Filters */}
        <div className="border-b border-border bg-muted/30 px-6 py-3 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-52 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search teams…"
              value={search}
              onChange={handleSearchChange}
              className="pl-9"
            />
          </div>

          <Select value={orgFilter} onValueChange={handleOrgChange}>
            <SelectTrigger className="w-52">
              <Building2 className="h-4 w-4 mr-2 text-muted-foreground shrink-0" />
              <SelectValue placeholder="All Organizations" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Organizations</SelectItem>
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

          {filterTypeOptions.length > 0 && (
            <Select
              value={typeFilter}
              onValueChange={(v) => {
                setTypeFilter(v);
                setPage(0);
              }}
            >
              <SelectTrigger className="w-48">
                <Tag className="h-4 w-4 mr-2 text-muted-foreground shrink-0" />
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {filterTypeOptions.map((t) => {
                  return (
                    <SelectItem key={t.teamTypeId} value={t.typeKey}>
                      <span className="flex items-center gap-2">
                        {renderIcon(
                          resolveTypeIcon(t.typeKey),
                          "h-3.5 w-3.5 text-muted-foreground",
                        )}
                        {t.displayName}
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          )}

          {(orgFilter !== "all" || typeFilter !== "all" || search) && (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground text-xs h-8"
              onClick={() => {
                setOrgFilter("all");
                setTypeFilter("all");
                setSearch("");
                setPage(0);
              }}
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto scroll-area px-6 py-4">
          {isLoading ? (
            <LoadingSkeleton />
          ) : data?.content && data.content.length > 0 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {data.content.map((team) => (
                  <TeamCard
                    key={team.teamId}
                    team={team}
                    orgName={
                      orgsData?.content.find(
                        (o) => o.organizationId === team.organizationId,
                      )?.name
                    }
                    resolvedType={
                      team.teamType ? typeMap.get(team.teamType) : undefined
                    }
                    onEdit={setEditTeam}
                    onManageMembers={setMembersTeam}
                    onDelete={(id) => setDeleteTeamId(id)}
                  />
                ))}
              </div>
              {data.totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Showing {startIndex}–{endIndex} of {data.totalElements}{" "}
                    teams
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                      disabled={page === 0}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => p + 1)}
                      disabled={page >= data.totalPages - 1}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              search={search}
              hasFilters={orgFilter !== "all" || typeFilter !== "all"}
              onCreate={() => setCreateOpen(true)}
            />
          )}
        </div>

        <CreateTeamDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          defaultOrganizationId={orgFilter !== "all" ? orgFilter : undefined}
        />
        {editTeam && (
          <EditTeamDialog
            team={editTeam}
            open={!!editTeam}
            onOpenChange={(open) => !open && setEditTeam(null)}
          />
        )}
        {membersTeam && (
          <ManageTeamMembersDialog
            team={membersTeam}
            open={!!membersTeam}
            onOpenChange={(open) => !open && setMembersTeam(null)}
          />
        )}

        <AlertDialog
          open={!!deleteTeamId}
          onOpenChange={(open) => !open && setDeleteTeamId(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Team</AlertDialogTitle>
              <AlertDialogDescription>
                This will remove the team and all its memberships. This action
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
    </TooltipProvider>
  );
}

// ─── Team Card ────────────────────────────────────────────────────────────────

interface TeamCardProps {
  team: Team;
  orgName?: string;
  resolvedType?: TeamType;
  onEdit: (team: Team) => void;
  onManageMembers: (team: Team) => void;
  onDelete: (teamId: string) => void;
}

const TeamCard = memo(function TeamCard({
  team,
  orgName,
  resolvedType,
  onEdit,
  onManageMembers,
  onDelete,
}: TeamCardProps) {
  const typeLabel = resolvedType?.displayName ?? team.teamType ?? null;
  // isSystem=true → standard/default type. isSystem=false → truly org-custom.
  const isCustomType = resolvedType ? !resolvedType.isSystem : false;
  const accent = accentFor(team.teamType);

  // Resolve the icon component once — but render via createElement to avoid
  // "component created during render" error that occurs when using as <TypeIcon />.
  const iconClass = `h-4 w-4 ${team.teamType ? accent.text : "text-primary"}`;
  const iconNode = team.teamType ? (
    renderIcon(resolveTypeIcon(team.teamType), iconClass)
  ) : (
    <Users2 className={iconClass} />
  );

  return (
    <Card className="group flex flex-col transition-all hover:shadow-md hover:border-primary/40 overflow-hidden">
      {/* Subtle top accent stripe keyed to the type colour */}
      {typeLabel && (
        <div className={`h-0.5 w-full ${accent.bg.replace("/10", "/60")}`} />
      )}

      <CardHeader className="pb-2 pt-4">
        <div className="flex items-start justify-between gap-2">
          {/* Avatar + name */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${accent.bg}`}
            >
              {iconNode}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-foreground truncate leading-tight text-sm">
                {team.name}
              </h3>
              {orgName && (
                <p className="text-[11px] text-muted-foreground flex items-center gap-1 truncate mt-0.5">
                  <Building2 className="h-2.5 w-2.5 shrink-0" />
                  {orgName}
                </p>
              )}
            </div>
          </div>

          {/* Active / Inactive status dot */}
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="mt-0.5 shrink-0">
                {team.active ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 text-muted-foreground/50" />
                )}
              </span>
            </TooltipTrigger>
            <TooltipContent className="text-xs">
              {team.active ? "Active" : "Inactive"}
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Type badge */}
        {typeLabel && (
          <div className="mt-2.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium
                    ${accent.bg} ${accent.text} ${accent.border}`}
                >
                  {team.teamType &&
                    renderIcon(
                      resolveTypeIcon(team.teamType),
                      "h-2.5 w-2.5 shrink-0",
                    )}
                  {typeLabel}
                  {isCustomType && (
                    <span
                      className={`ml-0.5 text-[9px] uppercase tracking-wide opacity-60`}
                    >
                      · org
                    </span>
                  )}
                </span>
              </TooltipTrigger>
              {resolvedType?.description ? (
                <TooltipContent side="top" className="max-w-52 text-xs">
                  {resolvedType.description}
                </TooltipContent>
              ) : isCustomType ? (
                <TooltipContent side="top" className="text-xs">
                  Custom type for this organization
                </TooltipContent>
              ) : null}
            </Tooltip>
          </div>
        )}
      </CardHeader>

      <CardContent className="flex flex-col gap-3 flex-1 pt-1 pb-4">
        {/* Description */}
        {team.description && (
          <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
            {team.description}
          </p>
        )}

        {/* Meta row */}
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground/70">
          {team.parentTeamId && (
            <span className="flex items-center gap-1">
              <GitBranch className="h-2.5 w-2.5" />
              Sub-team
            </span>
          )}
          {team.createdAt && (
            <span className="flex items-center gap-1 ml-auto">
              <CalendarDays className="h-2.5 w-2.5" />
              {formatDate(team.createdAt)}
            </span>
          )}
        </div>

        {/* Divider */}
        <div className="border-t border-border/50" />

        {/* Actions */}
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs h-8"
            onClick={() => onManageMembers(team)}
          >
            <Users2 className="h-3 w-3 mr-1.5" />
            Members
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onEdit(team)}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="text-xs">Edit team</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => onDelete(team.teamId)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="text-xs">Delete team</TooltipContent>
          </Tooltip>
        </div>
      </CardContent>
    </Card>
  );
});

// ─── Skeletons & Empty ────────────────────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Card key={i} className="overflow-hidden">
          <div className="h-0.5 w-full bg-muted" />
          <CardHeader className="pb-2">
            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-9 rounded-lg" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-2.5 w-32" />
              </div>
            </div>
            <Skeleton className="h-5 w-20 rounded-md mt-2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-3 w-full mb-3" />
            <Skeleton className="h-8 w-full rounded" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyState({
  search,
  hasFilters,
  onCreate,
}: {
  search: string;
  hasFilters: boolean;
  onCreate: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Users2 className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="mt-4 text-lg font-medium">
        {search || hasFilters ? "No teams found" : "No teams yet"}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-sm">
        {search
          ? `No teams match "${search}".`
          : hasFilters
            ? "Try adjusting your filters."
            : "Get started by creating your first team."}
      </p>
      {!search && !hasFilters && (
        <Button className="mt-4" size="sm" onClick={onCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Create Team
        </Button>
      )}
    </div>
  );
}
