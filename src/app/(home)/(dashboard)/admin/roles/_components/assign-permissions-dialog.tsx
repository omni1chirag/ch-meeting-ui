"use client";

import React, { useState, useMemo } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  usePermissions,
  useRolePermissions,
  useAssignRolePermissions,
  useRemoveRolePermissions,
} from "@/hooks/admin/use-permissions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, X, Filter, CheckCircle2, ChevronDown, ChevronRight } from "lucide-react";
import type {
  Role,
  Permission,
  TargetScope,
  PermissionEntry,
} from "@/types/admin.types";

interface AssignPermissionsDialogProps {
  role: Role;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface PermissionWithScope {
  permission: Permission;
  scopeLevel: TargetScope;
  isAssigned: boolean;
}

type PermissionPatch = {
  isAssigned?: boolean;
  scopeLevel?: TargetScope;
};

const SCOPE_OPTIONS: TargetScope[] = ["SELF", "TEAM", "ORG", "GLOBAL"];

export function AssignPermissionsDialog({
  role,
  open,
  onOpenChange,
}: AssignPermissionsDialogProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showOnlyAssigned, setShowOnlyAssigned] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());

  const [patch, setPatch] = useState<Record<string, PermissionPatch>>({});

  const { data: allPermissions } = usePermissions();
  const { data: rolePermissions } = useRolePermissions(role.roleId);
  const assignMutation = useAssignRolePermissions();
  const removeMutation = useRemoveRolePermissions();

  const permissionsMap = useMemo(() => {
    if (!allPermissions || !rolePermissions) return new Map();

    const assignedLookup = new Map(
      rolePermissions.map((rp) => [rp.permission.permissionId, rp])
    );

    const map = new Map<string, PermissionWithScope>();

    for (const perm of allPermissions) {
      const base = assignedLookup.get(perm.permissionId);
      const baseAssigned = !!base;
      const baseScope = base?.scopeLevel ?? perm.target;
      const override = patch[perm.permissionId];

      map.set(perm.permissionId, {
        permission: perm,
        isAssigned: override?.isAssigned ?? baseAssigned,
        scopeLevel: override?.scopeLevel ?? baseScope,
      });
    }

    return map;
  }, [allPermissions, rolePermissions, patch]);

  const categories = useMemo(() => {
    if (!allPermissions) return [];
    const cats = new Set(allPermissions.map((p) => p.category).filter(Boolean));
    return Array.from(cats).sort();
  }, [allPermissions]);

  const filteredPermissions = useMemo(() => {
    if (!allPermissions) return [];

    return allPermissions.filter((perm) => {
      const entry = permissionsMap.get(perm.permissionId);
      if (!entry) return false;

      const matchesSearch =
        !search ||
        perm.permissionKey.toLowerCase().includes(search.toLowerCase()) ||
        perm.description?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "all" || perm.category === selectedCategory;

      const matchesAssignedFilter = !showOnlyAssigned || entry.isAssigned;

      return matchesSearch && matchesCategory && matchesAssignedFilter;
    });
  }, [allPermissions, permissionsMap, search, selectedCategory, showOnlyAssigned]);

  // Group and flatten for virtualization
  const virtualItems = useMemo(() => {
    const groups = new Map<string, Permission[]>();

    filteredPermissions.forEach((perm) => {
      const cat = perm.category || "uncategorized";
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat)!.push(perm);
    });

    const items: Array<
      | { type: "header"; category: string; count: number }
      | { type: "permission"; permission: Permission }
    > = [];

    Array.from(groups.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([category, permissions]) => {
        items.push({ type: "header", category, count: permissions.length });
        
        if (!collapsedCategories.has(category)) {
          permissions.forEach((perm) => {
            items.push({ type: "permission", permission: perm });
          });
        }
      });

    return items;
  }, [filteredPermissions, collapsedCategories]);

  const parentRef = React.useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: virtualItems.length,
    getScrollElement: () => parentRef.current,
    estimateSize: (index) => {
      const item = virtualItems[index];
      return item.type === "header" ? 45 : 70; // header vs permission row
    },
    overscan: 5,
  });

  const toggleCategory = (category: string) => {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const handleTogglePermission = (permissionId: string, checked: boolean) => {
    setPatch((prev) => ({
      ...prev,
      [permissionId]: { ...prev[permissionId], isAssigned: checked },
    }));
  };

  const handleScopeChange = (permissionId: string, scope: TargetScope) => {
    setPatch((prev) => ({
      ...prev,
      [permissionId]: { ...prev[permissionId], scopeLevel: scope },
    }));
  };

  const handleSave = () => {
    if (!rolePermissions) return;

    const assignedLookup = new Map(
      rolePermissions.map((rp) => [rp.permission.permissionId, rp])
    );

    const newAssignments: PermissionEntry[] = [];
    const toRemove: string[] = [];

    for (const [permissionId, change] of Object.entries(patch)) {
      const existing = assignedLookup.get(permissionId);
      const finalAssigned = change.isAssigned ?? !!existing;
      const finalScope = change.scopeLevel ?? existing?.scopeLevel;

      if (finalAssigned && !existing) {
        newAssignments.push({ permissionId, scopeLevel: finalScope! });
      } else if (!finalAssigned && existing) {
        toRemove.push(permissionId);
      } else if (existing && finalScope !== existing.scopeLevel) {
        toRemove.push(permissionId);
        newAssignments.push({ permissionId, scopeLevel: finalScope! });
      }
    }

    const promises: Promise<unknown>[] = [];

    if (toRemove.length > 0) {
      promises.push(
        removeMutation.mutateAsync({
          roleId: role.roleId,
          permissionIds: toRemove,
        })
      );
    }

    if (newAssignments.length > 0) {
      promises.push(
        assignMutation.mutateAsync({
          roleId: role.roleId,
          payload: { permissions: newAssignments },
        })
      );
    }

    Promise.all(promises).finally(() => {
      setPatch({});
      onOpenChange(false);
    });
  };

  const handleCancel = () => {
    setPatch({});
    setSearch("");
    setSelectedCategory("all");
    setShowOnlyAssigned(false);
    setCollapsedCategories(new Set());
    onOpenChange(false);
  };

  const selectedCount = Array.from(permissionsMap.values()).filter(
    (e) => e.isAssigned
  ).length;

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-[900px] h-[85vh] flex flex-col p-0 gap-0">
        {/* Header - Fixed */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border shrink-0">
          <DialogTitle className="text-xl">Assign Permissions</DialogTitle>
          <DialogDescription>
            Configure permissions for <strong>{role.displayName}</strong>.
            Select permissions and set their scope level.
          </DialogDescription>
        </DialogHeader>

        {/* Filters - Fixed */}
        <div className="px-6 py-4 border-b border-border space-y-3 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search permissions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-9"
            />
            {search && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2"
                onClick={() => setSearch("")}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat || ""}>
                    {cat ? cat.toUpperCase() : "UNCATEGORIZED"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant={showOnlyAssigned ? "secondary" : "outline"}
              size="sm"
              onClick={() => setShowOnlyAssigned(!showOnlyAssigned)}
              className="ml-auto"
            >
              <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
              Assigned Only
            </Button>

            <span className="text-sm text-muted-foreground whitespace-nowrap">
              {filteredPermissions.length} result{filteredPermissions.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* Virtualized List - Scrollable */}
        <div
          ref={parentRef}
          className="flex-1 overflow-auto px-6"
          style={{ contain: "strict" }}
        >
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const item = virtualItems[virtualRow.index];

              return (
                <div
                  key={virtualRow.index}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  {item.type === "header" ? (
                    <CategoryHeader
                      category={item.category}
                      count={item.count}
                      isCollapsed={collapsedCategories.has(item.category)}
                      onToggle={() => toggleCategory(item.category)}
                    />
                  ) : (
                    <PermissionRow
                      permission={item.permission}
                      entry={permissionsMap.get(item.permission.permissionId)!}
                      onToggle={handleTogglePermission}
                      onScopeChange={handleScopeChange}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer - Fixed */}
        <DialogFooter className="px-6 py-4 border-t border-border flex items-center justify-between shrink-0">
          <div className="text-sm">
            <strong>{selectedCount}</strong>{" "}
            <span className="text-muted-foreground">
              permission{selectedCount !== 1 ? "s" : ""} selected
            </span>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// =============================================================================
// Category Header with Collapse
// =============================================================================

interface CategoryHeaderProps {
  category: string;
  count: number;
  isCollapsed: boolean;
  onToggle: () => void;
}

function CategoryHeader({
  category,
  count,
  isCollapsed,
  onToggle,
}: CategoryHeaderProps) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-2 w-full py-3 hover:bg-muted/50 transition-colors rounded-md group"
    >
      {isCollapsed ? (
        <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform" />
      ) : (
        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform" />
      )}
      <Badge variant="secondary" className="text-xs font-semibold uppercase">
        {category}
      </Badge>
      <div className="h-px flex-1 bg-border" />
      <span className="text-xs text-muted-foreground">{count}</span>
    </button>
  );
}

// =============================================================================
// Permission Row
// =============================================================================

interface PermissionRowProps {
  permission: Permission;
  entry: PermissionWithScope;
  onToggle: (permissionId: string, checked: boolean) => void;
  onScopeChange: (permissionId: string, scope: TargetScope) => void;
}

function PermissionRow({
  permission,
  entry,
  onToggle,
  onScopeChange,
}: PermissionRowProps) {
  return (
    <div
      className={`flex items-center gap-3 rounded-lg p-3 mb-2 transition-all ${
        entry.isAssigned
          ? "bg-primary/5 border-2 border-primary/30"
          : "bg-card border border-border hover:bg-muted/50"
      }`}
    >
      <Checkbox
        checked={entry.isAssigned}
        onCheckedChange={(checked) =>
          onToggle(permission.permissionId, checked as boolean)
        }
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <code className="text-sm font-mono text-foreground font-medium">
            {permission.permissionKey}
          </code>
          {permission.condition && (
            <Badge variant="outline" className="text-xs">
              {permission.condition}
            </Badge>
          )}
        </div>
        {permission.description && (
          <p className="text-xs text-muted-foreground line-clamp-1">
            {permission.description}
          </p>
        )}
      </div>

      {entry.isAssigned && (
        <Select
          value={entry.scopeLevel}
          onValueChange={(v) => onScopeChange(permission.permissionId, v as TargetScope)}
        >
          <SelectTrigger className="w-[110px] h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SCOPE_OPTIONS.map((scope) => (
              <SelectItem key={scope} value={scope}>
                {scope}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}