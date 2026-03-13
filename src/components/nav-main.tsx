"use client";

import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface NavItem {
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

interface NavMainProps {
  items: NavItem[];
  isSuperAdmin?: boolean;
}

export function NavMain({ items, isSuperAdmin = false }: NavMainProps) {
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Platform</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          // Group is active if any child URL matches current path
          const isGroupActive =
            item.items?.some((sub) => {
              const subUrl = sub.url.split("?")[0];
              return (
                pathname === sub.url ||
                pathname === subUrl ||
                (subUrl !== "/" && pathname.startsWith(subUrl + "/"))
              );
            }) ??
            (pathname === item.url ||
              (item.url !== "/" && pathname.startsWith(item.url + "/")));

          const isSAGroup = item.badge === "SA";

          return (
            <Collapsible
              key={item.title}
              asChild
              defaultOpen={isGroupActive || item.isActive}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    tooltip={item.title}
                    isActive={isGroupActive}
                    className={cn(isSAGroup && "text-amber-600 dark:text-amber-400")}
                  >
                    {item.icon && (
                      <item.icon
                        className={cn(isSAGroup && "text-amber-500")}
                      />
                    )}
                    <span className="flex-1">{item.title}</span>
                    {isSAGroup && isSuperAdmin && (
                      <Badge
                        variant="outline"
                        className="h-4 px-1 text-[9px] font-semibold text-amber-600 border-amber-500/30 bg-amber-500/10 shrink-0"
                      >
                        SA
                      </Badge>
                    )}
                    <ChevronRight className="ml-auto size-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 shrink-0" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => {
                      const subUrl = subItem.url.split("?")[0];
                      const isSubActive =
                        pathname === subItem.url ||
                        pathname === subUrl ||
                        (subUrl !== "/" && pathname.startsWith(subUrl + "/"));

                      return (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton asChild isActive={isSubActive}>
                            <Link href={subItem.url}>
                              <span>{subItem.title}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      );
                    })}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
