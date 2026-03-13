"use client"

import {
  type LucideIcon
} from "lucide-react"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem
} from "@/components/ui/sidebar"
import Link from "next/link"
import React from "react"

export function NavProjects({
  utilities,
}: {
  utilities: {
    name: string
    url: string
    icon: LucideIcon
    isComponent: boolean
    component?: React.ComponentType<React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>>
  }[]
}) {

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>Utilities</SidebarGroupLabel>
      <SidebarMenu>
        {utilities.map((item) => {
          if (item.isComponent && item.component) {
            return (
              <SidebarMenuItem key={`component-${item.name}`}>
                <item.component />
              </SidebarMenuItem>
            )
          }

          return (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton asChild>
                <Link href={item.url}>
                  <item.icon />
                  <span>{item.name}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}