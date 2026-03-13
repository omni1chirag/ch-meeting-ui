"use client";

import {
  AudioLines,
  AudioWaveform,
  Building2,
  LayoutDashboard,
  LucideIcon,
  Presentation,
  Settings2,
  Users2,
} from "lucide-react";
import * as React from "react";

import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useUser } from "./context/user-context";
import { useProfile } from "./context/profile-provider";
import { useAccessContext } from "@/hooks/use-access-context";
import { ContextSwitcher } from "@/components/shared/context-switcher";

// ─────────────────────────────────────────────────────────────────────────────
// Nav group type (shared with NavMain)
// ─────────────────────────────────────────────────────────────────────────────

export interface NavGroup {
  title: string;
  url: string;
  icon?: LucideIcon;
  isActive?: boolean;
  badge?: string;
  items?: {
    title: string;
    url: string;
    permissionKey?: string;
  }[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Static nav definitions
// ─────────────────────────────────────────────────────────────────────────────

const baseNav: NavGroup[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
    items: [{ title: "Meeting Analytics", url: "/dashboard" }],
  },
];

const meetingNav: NavGroup[] = [
  {
    title: "Meetings",
    url: "#",
    icon: Presentation,
    isActive: true,
    items: [
      { title: "Calendar", url: "/meetings/calendar" },
      { title: "Today", url: "/meetings/today" },
      { title: "Upcoming", url: "/meetings/upcoming" },
      { title: "History", url: "/meetings/history" },
      { title: "Schedule New", url: "/meetings/schedule" },
    ],
  },
];

const recordingNav: NavGroup[] = [
  {
    title: "Recordings",
    url: "#",
    icon: AudioLines,
    items: [{ title: "Uploaded Recordings", url: "/recordings" }],
  },
];

const teamManagerNav: NavGroup = {
  title: "Team Management",
  url: "#",
  icon: Users2,
  items: [
    { title: "Team Members", url: "/team/members" },
    { title: "Team Settings", url: "/team/settings" },
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// Admin items with PBAC permission keys — mirrors AdminSidebar's NAV_ITEMS
// ─────────────────────────────────────────────────────────────────────────────

const ADMIN_MANAGEMENT_ITEMS: NonNullable<NavGroup["items"]> = [
  { title: "Users", url: "/admin/users", permissionKey: "user:read:org" },
  { title: "Roles", url: "/admin/roles", permissionKey: "role:read:org" },
  {
    title: "Memberships",
    url: "/admin/memberships",
    permissionKey: "membership:read:org",
  },
  { title: "Teams", url: "/admin/teams", permissionKey: "team:read:org" },
];

const ADMIN_SYSTEM_ITEMS: NonNullable<NavGroup["items"]> = [
  {
    title: "Permissions",
    url: "/admin/permissions",
    permissionKey: "permission:read:global",
  },
  {
    title: "Organizations",
    url: "/admin/organizations",
    permissionKey: "organization:read:global",
  },
  {
    title: "Features",
    url: "/admin/features",
    permissionKey: "feature:read:global",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Admin nav builder — PBAC-filtered, matching AdminSidebar logic
// ─────────────────────────────────────────────────────────────────────────────

function buildAdminNav(
  isSuperAdmin: boolean,
  isOrgAdmin: boolean,
  accessContext: Record<string, boolean>,
  isLoading: boolean,
): NavGroup[] {
  if (!isSuperAdmin && !isOrgAdmin) return [];

  // While loading, show all items (same as AdminSidebar behaviour)
  const mgmtItems = ADMIN_MANAGEMENT_ITEMS.filter((item) => {
    if (isLoading || !item.permissionKey) return true;
    return (
      isSuperAdmin ||
      isOrgAdmin ||
      accessContext[item.permissionKey] === true
    );
  });

  const nav: NavGroup[] = [];

  if (mgmtItems.length > 0) {
    nav.push({
      title: "Organization",
      url: "#",
      icon: Building2,
      items: mgmtItems,
    });
  }

  if (isSuperAdmin) {
    nav.push({
      title: "System",
      url: "#",
      icon: Settings2,
      badge: "SA",
      items: ADMIN_SYSTEM_ITEMS,
    });
  }

  return nav;
}

// ─────────────────────────────────────────────────────────────────────────────
// Nav builder
// ─────────────────────────────────────────────────────────────────────────────

function buildNav(
  isSuperAdmin: boolean,
  isOrgAdmin: boolean,
  roleName: string | null | undefined,
  accessContext: Record<string, boolean>,
  accessLoading: boolean,
): NavGroup[] {
  const upper = roleName?.toUpperCase() ?? "";

  if (isSuperAdmin || isOrgAdmin) {
    return [
      ...baseNav,
      ...meetingNav,
      ...recordingNav,
      ...buildAdminNav(isSuperAdmin, isOrgAdmin, accessContext, accessLoading),
    ];
  }
  if (upper === "TEAM_MANAGER" || upper === "TEAM_LEAD") {
    return [...baseNav, ...meetingNav, ...recordingNav, teamManagerNav];
  }
  return [...baseNav, ...meetingNav, ...recordingNav];
}

// ─────────────────────────────────────────────────────────────────────────────
// App header logo
// ─────────────────────────────────────────────────────────────────────────────

function AppLogo() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" className="pointer-events-none select-none">
          <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
            <AudioWaveform className="size-4" />
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">Communication Hub</span>
            <span className="truncate text-xs text-sidebar-foreground/60">
              Meeting Intelligence
            </span>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { user } = useUser();
  const { isSuperAdmin, isOrgAdmin, orgRoleName } = useProfile();
  const { accessContext, isLoading: accessLoading } = useAccessContext();
  const { state } = useSidebar();

  // Guest sees no sidebar
  if (user?.roleName?.toUpperCase() === "GUEST") return <div />;

  const userNav = buildNav(
    isSuperAdmin,
    isOrgAdmin,
    orgRoleName ?? user?.roleName,
    accessContext,
    accessLoading,
  );

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <AppLogo />
        {(isOrgAdmin || isSuperAdmin) && state === "expanded" && (
          <div className="px-1 pb-1">
            <ContextSwitcher />
          </div>
        )}
      </SidebarHeader>

      <SidebarContent className="overflow-x-hidden scroll-area">
        <NavMain items={userNav} isSuperAdmin={isSuperAdmin} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user ?? undefined} />
      </SidebarFooter>
    </Sidebar>
  );
}
