"use client";

import { useProfile } from "@/components/context/profile-provider";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Building2, ChevronRight, Users2 } from "lucide-react";
import { AdminBreadcrumbs } from "./breadcrumbs";
import { ContextSwitcher } from "@/components/shared/context-switcher";

type Scope = "GLOBAL" | "ORG" | "TEAM";

const scopeConfig: Record<
  Scope,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    className: string;
  }
> = {
  GLOBAL: {
    label: "Global",
    icon: ({ className }) => (
      <span className={cn("text-[10px] font-bold leading-none", className)}>
        ✦
      </span>
    ),
    className:
      "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-400 hover:bg-amber-500/10",
  },
  ORG: {
    label: "Organization",
    icon: Building2,
    className:
      "bg-blue-500/10 text-blue-700 border-blue-500/20 dark:text-blue-400 hover:bg-blue-500/10",
  },
  TEAM: {
    label: "Team",
    icon: Users2,
    className:
      "bg-violet-500/10 text-violet-700 border-violet-500/20 dark:text-violet-400 hover:bg-violet-500/10",
  },
};

interface ScopeHeaderProps {
  /** Show the context switcher button. Default: true */
  showSwitcher?: boolean;
  /** Extra className for the outer container */
  className?: string;
}

export function ScopeHeader({
  showSwitcher = true,
  className,
}: ScopeHeaderProps) {
  const { orgName, teamName, activeContextType, isSuperAdmin } = useProfile();

  const scope: Scope =
    activeContextType === "TEAM"
      ? "TEAM"
      : activeContextType === "ORG"
        ? "ORG"
        : isSuperAdmin
          ? "GLOBAL"
          : "ORG";

  const config = scopeConfig[scope];
  const ScopeIcon = config.icon;

  return (
    <header
      className={cn(
        "flex h-12 shrink-0 items-center justify-between border-b border-border bg-card/80 backdrop-blur-sm px-4 gap-4",
        className,
      )}
    >
      {/* Left: scope badge + context trail + breadcrumbs */}
      <div className="flex items-center gap-2.5 min-w-0">
        {/* Scope badge with icon */}
        <Badge
          variant="outline"
          className={cn(
            "shrink-0 font-semibold text-[10px] h-5 gap-1 pr-1.5 pl-1",
            config.className,
          )}
        >
          <ScopeIcon className="h-2.5 w-2.5" />
          {config.label}
        </Badge>

        {/* Context trail: Org › Team */}
        <div className="flex items-center gap-1 text-sm min-w-0">
          {orgName && (
            <span className="font-medium text-foreground truncate max-w-[180px]">
              {orgName}
            </span>
          )}
          {teamName && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
              <span className="font-medium text-foreground truncate max-w-[160px]">
                {teamName}
              </span>
            </>
          )}
        </div>

        {/* Page breadcrumbs — hidden on narrow viewports */}
        <div className="hidden sm:flex items-center">
          <AdminBreadcrumbs />
        </div>
      </div>

      {/* Right: context switcher */}
      {showSwitcher && (
        <div className="shrink-0">
          <ContextSwitcher />
        </div>
      )}
    </header>
  );
}
