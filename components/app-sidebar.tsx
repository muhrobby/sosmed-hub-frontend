"use client"

import * as React from "react"
import {
  LayoutDashboard,
  Store,
  Users,
  Settings,
  TrendingUp,
  FileSpreadsheet,
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { usePathname } from "next/navigation"
import Link from "next/link"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { NavUser } from "@/components/nav-user"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { canViewAllStores, canViewDashboardAll, canCreateStore, canManageUsers, canExportAllData, isAuthenticated } = useAuth()
  const pathname = usePathname()

  const canViewDashboard = canViewDashboardAll()

  const navMain = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboard,
      visible: isAuthenticated && canViewDashboard,
    },
    {
      title: "Stores",
      url: "/stores",
      icon: Store,
      visible: isAuthenticated && (canViewAllStores() || canCreateStore()),
    },
    {
      title: "Export Data",
      url: "/export",
      icon: FileSpreadsheet,
      visible: isAuthenticated && canExportAllData(),
    },
  ]

  const navSecondary = [
    {
      title: "Users",
      url: "/users",
      icon: Users,
      visible: isAuthenticated && canManageUsers(),
    },
    {
      title: "Settings",
      url: "/settings",
      icon: Settings,
      visible: isAuthenticated,
    },
  ]

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/dashboard" className="flex items-center gap-2 font-medium">
                <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
                  <TrendingUp className="size-4" />
                </div>
                <span className="text-base font-semibold">
                  {process.env.NEXT_PUBLIC_APP_NAME || "SOSMED HUB"}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navMain.map(
            (item) =>
              item.visible && (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={item.title} isActive={pathname === item.url}>
                    <Link href={item.url} className="flex items-center gap-2">
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ),
          )}
        </SidebarMenu>
        
        {navSecondary.some((item) => item.visible) && (
          <>
            <div className="mt-auto px-3 py-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase">Admin</p>
            </div>
            <SidebarMenu>
              {navSecondary.map(
                (item) =>
                  item.visible && (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild tooltip={item.title} isActive={pathname === item.url}>
                        <Link href={item.url} className="flex items-center gap-2">
                          <item.icon className="size-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ),
              )}
            </SidebarMenu>
          </>
        )}
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
