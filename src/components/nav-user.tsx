"use client";

import {
  BadgeCheck,
  Bell,
  ChevronsUpDown,
  LogOut,
  Palette,
  Shield,
  Sparkles,
  Blocks
} from "lucide-react";

import { logout } from "@/app/actions/auth-actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { disconnectSocket } from "@/lib/socket";
import { UserProfile } from "@/types/user";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { NotificationBell } from "./notifications/notification-bell";
import AppearanceDialog from "./themes/appearance-dialog";
import { useThemeColor } from "./themes/theme-color-provider";
import { getContrastRatio } from "./ui/color-picker";
import { useAuth } from "./context/auth-conext";
import { useProfile } from "./context/profile-provider";
import { updateUserAppearance } from "@/services/user.service";

function getInitials(firstName?: string, lastName?: string): string {
  const first = firstName?.charAt(0).toUpperCase() ?? "";
  const last = lastName?.charAt(0).toUpperCase() ?? "";
  return `${first}${last}` || "?";
}

export function NavUser({ user }: { user?: UserProfile }) {
  const { isMobile, setHoverLocked, open, setOpen } = useSidebar();
  const { chatColorTheme, theme, themeColor } = useThemeColor();
  const { setAuthenticated } = useAuth();
  const { orgName, isSuperAdmin, isOrgAdmin, orgRoleName } = useProfile();
  const router = useRouter();
  const [appearanceOpen, setAppearanceOpen] = useState(false);

  const fontColor =
    getContrastRatio(user?.preference?.chatColorTheme ?? "#ffffff") ===
      "text-black"
      ? "black"
      : "white";

  const handleLogout = () => {
    logout().then(() => {
      disconnectSocket();
      setAuthenticated(false);
      router.push("/");
    });
  };

  const handleDropdownOpenChange = (isOpen: boolean) => {
    if (!isMobile) {
      setHoverLocked(isOpen);
      if (!isOpen && open) setOpen(false);
    }
  };

  const handleAppearanceOpen = (isOpen: boolean) => {
    setAppearanceOpen(isOpen);
    if (!isMobile) setHoverLocked(isOpen);
  };

  const handleAppearanceSave = async () => {
    await updateUserAppearance(theme ?? "system", themeColor, chatColorTheme);
  };

  const roleLabel = isSuperAdmin
    ? "Super Admin"
    : isOrgAdmin
      ? "Org Admin"
      : (orgRoleName ?? user?.roleName ?? "Member");

  const initials = getInitials(user?.firstName, user?.lastName);
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ");

  return (
    <>
      {/* Notification Bell */}
      <SidebarMenu>
        <SidebarMenuItem>
          <NotificationBell />
        </SidebarMenuItem>

        {/* Profile trigger */}
        <SidebarMenuItem>
          <DropdownMenu onOpenChange={handleDropdownOpenChange}>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <Avatar
                  className="h-8 w-8 rounded-lg shrink-0"
                  style={{ backgroundColor: chatColorTheme, color: fontColor }}
                >
                  <AvatarImage src={user?.avatar} alt={fullName} />
                  <AvatarFallback
                    className="rounded-lg text-xs font-semibold"
                    style={{ backgroundColor: chatColorTheme, color: fontColor }}
                  >
                    {initials}
                  </AvatarFallback>
                </Avatar>

                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    {fullName || user?.email}
                  </span>
                  <span className="truncate text-xs text-sidebar-foreground/60">
                    {roleLabel}
                    {isSuperAdmin && (
                      <span className="ml-1 text-amber-500">✦</span>
                    )}
                  </span>
                </div>
                <ChevronsUpDown className="ml-auto size-4 shrink-0" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              className="w-(--radix-dropdown-menu-trigger-width) min-w-60 rounded-lg"
              side={isMobile ? "bottom" : "right"}
              align="end"
              sideOffset={4}
            >
              {/* Profile header */}
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2.5 px-3 py-2.5 text-left">
                  <Avatar
                    className="h-9 w-9 rounded-lg shrink-0"
                    style={{ backgroundColor: chatColorTheme, color: fontColor }}
                  >
                    <AvatarImage src={user?.avatar} alt={fullName} />
                    <AvatarFallback
                      className="rounded-lg text-sm font-semibold"
                      style={{ backgroundColor: chatColorTheme, color: fontColor }}
                    >
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">
                      {fullName || user?.email}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {user?.email}
                    </span>
                  </div>
                </div>

                {/* Role + Org context bar */}
                <div className="flex items-center gap-2 px-3 py-1.5 border-t border-border">
                  <Badge
                    variant="outline"
                    className={
                      isSuperAdmin
                        ? "text-amber-600 border-amber-500/30 bg-amber-500/10 text-[10px] h-5"
                        : isOrgAdmin
                          ? "text-blue-600 border-blue-500/20 bg-blue-500/10 text-[10px] h-5"
                          : "text-[10px] h-5"
                    }
                  >
                    {isSuperAdmin ? (
                      <>
                        <Sparkles className="h-2.5 w-2.5 mr-1" />
                        Super Admin
                      </>
                    ) : (
                      <>
                        <Shield className="h-2.5 w-2.5 mr-1" />
                        {roleLabel}
                      </>
                    )}
                  </Badge>
                  {orgName && (
                    <span className="text-xs text-muted-foreground truncate">
                      {orgName}
                    </span>
                  )}
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <Link href="/account">
                  <DropdownMenuItem>
                    <BadgeCheck className="mr-2 h-4 w-4" />
                    Account
                  </DropdownMenuItem>
                </Link>
                <Link  href="/integrations">
                  <DropdownMenuItem>
                    <Blocks className="mr-2 h-4 w-4" />
                    Integrations
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuItem onClick={() => handleAppearanceOpen(true)}>
                  <Palette className="mr-2 h-4 w-4" />
                  Appearance
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Bell className="mr-2 h-4 w-4" />
                  Notifications
                </DropdownMenuItem>


              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={handleLogout}
                className="text-destructive focus:text-destructive"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>

      {/* Appearance dialog — controlled separately so it stays open when dropdown closes */}
      <AppearanceDialog
        open={appearanceOpen}
        onOpenChange={async (open) => {
          if (!open) await handleAppearanceSave();
          handleAppearanceOpen(open);
        }}
      />
    </>
  );
}
