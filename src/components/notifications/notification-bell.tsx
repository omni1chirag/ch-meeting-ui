import { cn } from "@/lib/utils";
import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useNotification } from "../context/notification-conext";
import { Avatar } from "../ui/avatar";
import { SidebarMenuButton, useSidebar } from "../ui/sidebar";

export function NotificationBell({ fromMobileHeader }: { fromMobileHeader?: boolean }) {
  const { isMobile } = useSidebar();

  const { unreadCount } = useNotification();
  const router = useRouter();

  const displayCount = unreadCount > 9 ? "9+" : unreadCount.toString();
  if (fromMobileHeader && isMobile) {
    return (
      <button
        onClick={() => router.push("/notifications")}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-sidebar-accent"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span
            className={cn(
              "absolute -top-1 -right-1 rounded-full bg-red-600 text-white text-[10px] font-semibold",
              unreadCount > 9
                ? "px-1 h-4"
                : "h-3 w-3 flex items-center justify-center",
            )}
          >
            {displayCount}
          </span>
        )}
      </button>
    );
  }
  if(!fromMobileHeader && !isMobile){
    return (
      <SidebarMenuButton
        size="lg"
        className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground overflow-visible "
        onClick={() => router.push("/notifications")}
      >
        <div className="relative inline-flex h-8 w-8  items-center justify-center">
          <Avatar className="h-7 w-7 items-center justify-center ml-0.5 overflow-visible">
            <Bell className="h-4.5 w-4.5 " />
            {unreadCount > 0 && (
              <span
                className={cn(
                  "absolute flex items-center justify-center rounded-full bg-red-600 font-semibold text-white pointer-events-none",
                  unreadCount > 9
                    ? "-top-1 -right-1 h-4 px-1 text-[10px]"
                    : "-top-0.5 -right-0.5 h-3 p-1 w-3 text-[10px]",
                )}
              >
                {displayCount}
              </span>
            )}
          </Avatar>
        </div>
        <div className="grid flex-1 text-left text-sm leading-tight">
          <span className="truncate font-medium">Notifications</span>
        </div>
      </SidebarMenuButton>
    );
  }
  return null;
}
