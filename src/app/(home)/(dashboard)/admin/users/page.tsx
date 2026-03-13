"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useOrganizations } from "@/hooks/admin/use-organizations";
import { useAdminUsers } from "@/hooks/admin/use-users";
import { useDebounce } from "@/hooks/use-debounce";
import type { User } from "@/types/admin.types";
import {
  Eye,
  Mail,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Users
} from "lucide-react";
import { memo, useCallback, useState } from "react";
import { InviteUserDialog } from "./_components/invite-user-dialog";
import { UserDetailSheet } from "./_components/user-detail-sheet";
import { UserFormDialog } from "./_components/user-form-dialog";

const PAGE_SIZE = 20;

export default function UsersPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [orgFilter, setOrgFilter] = useState("all");
  const [viewUserId, setViewUserId] = useState<string | null>(null);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 300);
  const { data: orgsData } = useOrganizations({ page: 0, size: 200 });

  const { data, isLoading } = useAdminUsers({
    page,
    size: PAGE_SIZE,
    search: debouncedSearch || undefined,
    organizationId: orgFilter !== "all" ? orgFilter : undefined,
    sort: "firstName,asc",
  });

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(0);
  }, []);

  const orgOptions = [
    { value: "all", label: "All Organizations" },
    ...(orgsData?.content ?? [])
      .filter((o) => !!o.organizationId)
      .map((o) => ({ value: o.organizationId, label: o.name, hint: o.slug })),
  ];

  const start = page * PAGE_SIZE + 1;
  const end = data ? Math.min((page + 1) * PAGE_SIZE, data.totalElements) : 0;

  return (
    <div className="flex h-full flex-col">
      {/* ── header ──────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Users</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage users, roles, and permission overrides
          </p>
        </div>
        {/* both actions visible at all times */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setInviteOpen(true)}
          >
            <Mail className="h-4 w-4 mr-2" />
            Invite via Email
          </Button>
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* ── filters ─────────────────────────────────────────────────────────── */}
      <div className="border-b border-border bg-muted/30 px-6 py-3 flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or email…"
            value={search}
            onChange={handleSearch}
            className="pl-9"
          />
        </div>
        {/* SearchableSelect handles 25+ orgs without issue */}
        <div className="w-60">
          <SearchableSelect
            options={orgOptions}
            value={orgFilter}
            onValueChange={(v) => {
              setOrgFilter(v || "all");
              setPage(0);
            }}
            placeholder="Filter by organization…"
          />
        </div>
        {data && (
          <p className="text-sm text-muted-foreground ml-auto">
            {data.totalElements} user{data.totalElements !== 1 ? "s" : ""}
          </p>
        )}
      </div>

      {/* ── table ───────────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-auto p-6">
        {isLoading ? (
          <TableSkeleton />
        ) : data?.content && data.content.length > 0 ? (
          <>
            <div className="rounded-lg border border-border bg-card">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="font-semibold">User</TableHead>
                    <TableHead className="font-semibold">Role</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="font-semibold">Overrides</TableHead>
                    <TableHead className="w-[120px] font-semibold">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.content.map((user: User) => (
                    <UserRow
                      key={user.userId}
                      user={user}
                      onView={() => setViewUserId(user.userId)}
                      onEdit={() => setEditUser(user)}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>

            {data.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Showing {start}–{end} of {data.totalElements}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => p - 1)}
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
            onAdd={() => setAddOpen(true)}
            onInvite={() => setInviteOpen(true)}
          />
        )}
      </div>

      {/* ── panels & dialogs ────────────────────────────────────────────────── */}

      {/* view / override / permissions side-sheet */}
      <UserDetailSheet
        userId={viewUserId}
        open={!!viewUserId}
        onOpenChange={(o) => !o && setViewUserId(null)}
      />

      {/* edit user dialog — opened from row action */}
      {editUser && (
        <UserFormDialog
          open={!!editUser}
          onOpenChange={(o) => !o && setEditUser(null)}
          user={editUser as never} // User from list; detail loaded inside dialog
        />
      )}

      {/* add user dialog */}
      <UserFormDialog open={addOpen} onOpenChange={setAddOpen} />

      {/* invite via email dialog */}
      <InviteUserDialog open={inviteOpen} onOpenChange={setInviteOpen} />
    </div>
  );
}

/* ── row ────────────────────────────────────────────────────────────────────── */

const UserRow = memo(function UserRow({
  user,
  onView,
  onEdit,
}: {
  user: User;
  onView: () => void;
  onEdit: () => void;
}) {
  const initials =
    `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() ||
    "?";

  return (
    <TableRow className="hover:bg-muted/50">
      <TableCell>
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.avatarUrl} />
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium text-foreground text-sm">
              {user.firstName} {user.lastName}
            </div>
            {user.email && (
              <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                <Mail className="h-3 w-3" />
                {user.email}
              </div>
            )}
          </div>
        </div>
      </TableCell>

      <TableCell>
        {user.roleName ? (
          <Badge variant="secondary" className="text-xs">
            {user.roleName}
          </Badge>
        ) : (
          <span className="text-muted-foreground text-sm">—</span>
        )}
      </TableCell>

      <TableCell>
        <Badge
          variant="outline"
          className={
            user.active
              ? "bg-green-500/10 text-green-600 border-green-500/20"
              : "bg-gray-500/10 text-gray-500 border-gray-500/20"
          }
        >
          {user.active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>

      <TableCell>
        {user.overrideCount > 0 ? (
          <Badge
            variant="outline"
            className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-xs"
          >
            <ShieldCheck className="h-3 w-3 mr-1" />
            {user.overrideCount}
          </Badge>
        ) : (
          <span className="text-muted-foreground text-sm">—</span>
        )}
      </TableCell>

      <TableCell>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-xs"
            onClick={(e) => {
              e.stopPropagation();
              onView();
            }}
          >
            <Eye className="h-3.5 w-3.5 mr-1" />
            View
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
});

/* ── skeletons & empty ──────────────────────────────────────────────────────── */

function TableSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="font-semibold">User</TableHead>
            <TableHead className="font-semibold">Role</TableHead>
            <TableHead className="font-semibold">Status</TableHead>
            <TableHead className="font-semibold">Overrides</TableHead>
            <TableHead className="font-semibold">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 8 }).map((_, i) => (
            <TableRow key={i}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-36" />
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-20" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-16" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-12" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-7 w-20" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function EmptyState({
  search,
  onAdd,
  onInvite,
}: {
  search: string;
  onAdd: () => void;
  onInvite: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Users className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="mt-4 text-lg font-medium">
        {search ? "No users found" : "No users yet"}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-sm">
        {search
          ? `No users match "${search}".`
          : "Add users directly or invite them via email."}
      </p>
      {!search && (
        <div className="flex gap-2 mt-4">
          <Button variant="outline" size="sm" onClick={onInvite}>
            <Mail className="h-4 w-4 mr-2" />
            Invite via Email
          </Button>
          <Button size="sm" onClick={onAdd}>
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </div>
      )}
    </div>
  );
}
