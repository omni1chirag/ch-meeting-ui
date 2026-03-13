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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useAdminUserDetail,
  useRevokeUserOverride,
  useUserOverrides,
  type UserOverride,
  type EffectivePermission,
} from "@/hooks/admin/use-users";
import { useMemberships } from "@/hooks/admin/use-membership";
import { format } from "date-fns";
import {
  Building2,
  CheckCircle2,
  Clock,
  Key,
  Pencil,
  Plus,
  Shield,
  ShieldCheck,
  Trash2,
  Users2,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { AddOverrideDialog } from "./add-overide-dialog";
import { UserFormDialog } from "./user-form-dialog";
import type { Membership } from "@/types/admin.types";

interface Props {
  userId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserDetailSheet({ userId, open, onOpenChange }: Props) {
  const { data: user, isLoading } = useAdminUserDetail(userId);
  const { data: overrides, isLoading: ovL } = useUserOverrides(userId);
  const { data: memberships, isLoading: mL } = useMemberships({
    userId: userId ?? undefined,
  });
  const revoke = useRevokeUserOverride();

  const [addOverrideOpen, setAddOverrideOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [revokeId, setRevokeId] = useState<string | null>(null);

  const initials = user
    ? `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()
    : "?";

  const handleRevoke = () => {
    if (!revokeId || !userId) return;
    revoke.mutate(
      { userId, overrideId: revokeId },
      { onSuccess: () => setRevokeId(null) },
    );
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange} >
        <SheetContent className="w-full sm:max-w-[600px] overflow-y-auto p-6">
          {/* ── header ──────────────────────────────────────────────────── */}
          <SheetHeader className="pb-4">
            {isLoading ? (
              <div className="flex items-center gap-4">
                <Skeleton className="h-16 w-16 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
            ) : user ? (
              <div className="flex items-start gap-4">
                <Avatar className="h-16 w-16 shrink-0">
                  <AvatarImage src={user.avatarUrl} />
                  <AvatarFallback className="text-lg">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <SheetTitle className="text-xl">
                        {user.firstName} {user.lastName}
                      </SheetTitle>
                      <SheetDescription className="mt-0.5 flex flex-col gap-0.5">
                        <span>{user.email}</span>
                        {user.username && (
                          <span className="text-xs">@{user.username}</span>
                        )}
                      </SheetDescription>
                    </div>
                    {/* ── Edit Profile button — opens UserFormDialog ── */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      onClick={() => setEditOpen(true)}
                    >
                      <Pencil className="h-3.5 w-3.5 mr-1.5" />
                      Edit
                    </Button>
                  </div>

                  <div className="flex items-center gap-2 mt-2 flex-wrap">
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
                    {user.baseRole && (
                      <Badge variant="secondary">
                        <Shield className="h-3 w-3 mr-1" />
                        {user.baseRole.displayName}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </SheetHeader>

          {/* ── tabs ────────────────────────────────────────────────────── */}
          <Tabs defaultValue="memberships" className="mt-4">
            <TabsList className="w-full">
              <TabsTrigger value="memberships" className="flex-1">
                <Building2 className="h-4 w-4 mr-2" />
                Orgs &amp; Teams
                {(memberships?.content.length ?? 0) > 0 && (
                  <Badge variant="secondary" className="ml-2 text-xs">
                    {memberships!.content.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="overrides" className="flex-1">
                <ShieldCheck className="h-4 w-4 mr-2" />
                Overrides
                {(overrides?.length ?? 0) > 0 && (
                  <Badge variant="secondary" className="ml-2 text-xs">
                    {overrides!.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="permissions" className="flex-1">
                <Key className="h-4 w-4 mr-2" />
                Effective
              </TabsTrigger>
            </TabsList>

            {/* ── memberships ─────────────────────────────────────────── */}
            <TabsContent value="memberships" className="mt-4">
              {mL ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-lg" />
                  ))}
                </div>
              ) : memberships && memberships.content.length > 0 ? (
                <div className="space-y-3">
                  {memberships.content.map((m: Membership) => (
                    <MembershipCard key={m.id} m={m} />
                  ))}
                </div>
              ) : (
                <Empty
                  icon={<Building2 />}
                  text="Not a member of any organization"
                />
              )}
            </TabsContent>

            {/* ── overrides ───────────────────────────────────────────── */}
            <TabsContent value="overrides" className="mt-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-muted-foreground">
                  Direct grants/denials for this user
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setAddOverrideOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Override
                </Button>
              </div>

              {ovL ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-lg" />
                  ))}
                </div>
              ) : overrides && overrides.length > 0 ? (
                <div className="space-y-3">
                  {overrides.map((ov: UserOverride) => (
                    <OverrideCard
                      key={ov.userPolicyId}
                      ov={ov}
                      onRevoke={setRevokeId}
                    />
                  ))}
                </div>
              ) : (
                <Empty
                  icon={<ShieldCheck />}
                  text="No overrides — permissions come from role"
                />
              )}
            </TabsContent>

            {/* ── effective permissions ────────────────────────────────── */}
            <TabsContent value="permissions" className="mt-4">
              {isLoading ? (
                <div className="space-y-2">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-8 w-full rounded" />
                  ))}
                </div>
              ) : user?.effectivePermissions &&
                user.effectivePermissions.length > 0 ? (
                <div className="space-y-0.5">
                  {user.effectivePermissions.map(
                    (p: EffectivePermission, i: number) => (
                      <EffPermRow key={i} perm={p} />
                    ),
                  )}
                </div>
              ) : (
                <Empty
                  icon={<Key />}
                  text="No effective permissions computed"
                />
              )}
            </TabsContent>
          </Tabs>
        </SheetContent>
      </Sheet>

      {/* ── edit profile dialog ──────────────────────────────────────────── */}
      {user && (
        <UserFormDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          user={user}
        />
      )}

      {/* ── add override ────────────────────────────────────────────────── */}
      {userId && (
        <AddOverrideDialog
          userId={userId}
          open={addOverrideOpen}
          onOpenChange={setAddOverrideOpen}
        />
      )}

      {/* ── revoke confirm ──────────────────────────────────────────────── */}
      <AlertDialog
        open={!!revokeId}
        onOpenChange={(o) => !o && setRevokeId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke Override</AlertDialogTitle>
            <AlertDialogDescription>
              The user will fall back to their role&apos;s permissions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRevoke}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Revoke
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/* ── membership card — shows real names ─────────────────────────────────────── */

function MembershipCard({ m }: { m: Membership }) {
  const statusColor: Record<string, string> = {
    ACTIVE: "bg-green-500/10 text-green-600 border-green-500/20",
    INACTIVE: "bg-gray-500/10 text-gray-500 border-gray-500/20",
    PENDING: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  };

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {m.teamId ? (
            <Users2 className="h-4 w-4 text-muted-foreground shrink-0" />
          ) : (
            <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
          <div className="min-w-0">
            {/* org name — falls back to short ID */}
            <p className="text-sm font-medium truncate">
              {m.organizationName ?? `Org ${m.organizationId.slice(0, 8)}…`}
            </p>
            {/* team name if in a team */}
            {m.teamId && (
              <p className="text-xs text-muted-foreground">
                Team:{" "}
                <span className="font-medium">
                  {m.teamName ?? `${m.teamId.slice(0, 8)}…`}
                </span>
              </p>
            )}
          </div>
        </div>
        <Badge variant="outline" className={statusColor[m.status] ?? ""}>
          {m.status}
        </Badge>
      </div>

      {/* role name */}
      {m.roleId && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Shield className="h-3 w-3 shrink-0" />
          Role:{" "}
          <span className="font-medium text-foreground">
            {m.roleName ?? `${m.roleId.slice(0, 8)}…`}
          </span>
        </div>
      )}
    </div>
  );
}

/* ── override card ──────────────────────────────────────────────────────────── */

function OverrideCard({
  ov,
  onRevoke,
}: {
  ov: UserOverride;
  onRevoke: (id: string) => void;
}) {
  const isAllow = ov.effect === "ALLOW";
  return (
    <div className="flex items-start justify-between p-3 rounded-lg border border-border bg-card gap-3">
      <div className="flex items-start gap-3 min-w-0">
        {isAllow ? (
          <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
        ) : (
          <XCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
        )}
        <div className="min-w-0">
          <p className="text-sm font-mono font-medium truncate">
            {ov.permission?.permissionKey}
          </p>
          {ov.permission?.description && (
            <p className="text-xs text-muted-foreground truncate">
              {ov.permission.description}
            </p>
          )}
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            <Badge
              variant="outline"
              className={
                isAllow
                  ? "text-xs bg-green-500/10 text-green-600 border-green-500/20"
                  : "text-xs bg-red-500/10 text-red-600 border-red-500/20"
              }
            >
              {ov.effect}
            </Badge>
            {ov.expiresAt && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Expires {format(new Date(ov.expiresAt), "MMM d, yyyy")}
              </span>
            )}
          </div>
          {ov.reason && (
            <p className="text-xs text-muted-foreground mt-1 italic">
              {ov.reason}
            </p>
          )}
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-destructive hover:text-destructive shrink-0"
        onClick={() => onRevoke(ov.userPolicyId)}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

/* ── effective permission row ───────────────────────────────────────────────── */

function EffPermRow({ perm }: { perm: EffectivePermission }) {
  const isAllow = perm.effect === "ALLOW";
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded hover:bg-muted/50 gap-3">
      <div className="flex items-center gap-2 min-w-0">
        {isAllow ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />
        ) : (
          <XCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />
        )}
        <span className="text-sm font-mono truncate">{perm.permissionKey}</span>
      </div>
      <span className="text-xs text-muted-foreground shrink-0 max-w-[160px] truncate">
        {perm.source}
      </span>
    </div>
  );
}

/* ── generic empty state ────────────────────────────────────────────────────── */

function Empty({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="text-center py-10 text-muted-foreground">
      <div className="flex justify-center mb-2 opacity-30 [&>svg]:h-10 [&>svg]:w-10">
        {icon}
      </div>
      <p className="text-sm">{text}</p>
    </div>
  );
}
