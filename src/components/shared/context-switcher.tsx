"use client";

import { MembershipContext, useProfile } from "@/components/context/profile-provider";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  Building2,
  Check,
  ChevronDown,
  Loader2,
  RefreshCw,
  Users2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function ContextLabel({ m }: { m: MembershipContext }) {
  return (
    <div className="flex items-start gap-2.5 min-w-0 flex-1">
      <div
        className={cn(
          "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
          m.type === "TEAM"
            ? "bg-violet-500/10 text-violet-600"
            : "bg-blue-500/10 text-blue-600",
        )}
      >
        {m.type === "TEAM" ? (
          <Users2 className="h-3.5 w-3.5" />
        ) : (
          <Building2 className="h-3.5 w-3.5" />
        )}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground truncate leading-tight">
          {m.type === "TEAM" ? m.teamName : m.orgName}
        </p>
        <p className="text-xs text-muted-foreground truncate">
          {m.type === "TEAM" ? m.orgName : m.roleDisplayName || m.roleName}
          {m.type === "TEAM" && m.roleName && (
            <span className="ml-1 opacity-70">
              · {m.roleDisplayName || m.roleName}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export function ContextSwitcher() {
  const {
    orgName,
    teamName,
    activeContextType,
    memberships,
    membershipsLoading,
    isSwitching,
    switchContext,
    refetchMemberships,
  } = useProfile();

  const [open, setOpen] = useState(false);

  const activeLabel =
    activeContextType === "TEAM" && teamName
      ? teamName
      : (orgName ?? "Select context");

  const handleSwitch = async (m: MembershipContext) => {
    if (m.active) {
      setOpen(false);
      return;
    }
    setOpen(false);
    try {
      await switchContext(m.orgId, m.teamId ?? undefined);
    } catch {
      toast.error("Failed to switch context. Please try again.");
    }
  };

  // Group: org-level first, then team contexts per org
  const orgContexts = memberships.filter((m) => m.type === "ORG");
  const teamContexts = memberships.filter((m) => m.type === "TEAM");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 max-w-[200px] px-2.5"
          disabled={isSwitching}
        >
          {isSwitching ? (
            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
          ) : activeContextType === "TEAM" ? (
            <Users2 className="h-3.5 w-3.5 shrink-0 text-violet-500" />
          ) : (
            <Building2 className="h-3.5 w-3.5 shrink-0 text-blue-500" />
          )}
          <span className="truncate text-xs font-medium">{activeLabel}</span>
          <ChevronDown className="h-3 w-3 shrink-0 text-muted-foreground ml-auto" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-72 p-0" align="start" sideOffset={6}>
        <div className="flex items-center justify-between px-3 py-2 border-b border-border">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Switch Context
          </p>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={refetchMemberships}
            disabled={membershipsLoading}
          >
            <RefreshCw
              className={cn(
                "h-3 w-3 text-muted-foreground",
                membershipsLoading && "animate-spin",
              )}
            />
          </Button>
        </div>

        <div className="py-1 max-h-72 overflow-y-auto">
          {membershipsLoading ? (
            <div className="px-3 py-2 space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : memberships.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-muted-foreground">
              No contexts available
            </p>
          ) : (
            <>
              {orgContexts.length > 0 && (
                <>
                  <p className="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">
                    Organizations
                  </p>
                  {orgContexts.map((m) => (
                    <ContextItem
                      key={`${m.orgId}-org`}
                      m={m}
                      onSelect={() => handleSwitch(m)}
                    />
                  ))}
                </>
              )}

              {teamContexts.length > 0 && (
                <>
                  {orgContexts.length > 0 && <Separator className="my-1" />}
                  <p className="px-3 pt-1 pb-1 text-xs font-medium text-muted-foreground">
                    Teams
                  </p>
                  {teamContexts.map((m) => (
                    <ContextItem
                      key={`${m.orgId}-${m.teamId}`}
                      m={m}
                      onSelect={() => handleSwitch(m)}
                    />
                  ))}
                </>
              )}
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Individual row
// ─────────────────────────────────────────────────────────────────────────────

function ContextItem({
  m,
  onSelect,
}: {
  m: MembershipContext;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-2 px-3 py-2 text-left transition-colors",
        m.active ? "bg-primary/5" : "hover:bg-muted/60 cursor-pointer",
      )}
    >
      <ContextLabel m={m} />
      {m.active && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
    </button>
  );
}
