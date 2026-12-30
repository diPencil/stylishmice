"use client"

import type { ReactNode } from "react"
import { SidebarProvider } from "@/components/ui/navigation/sidebar"
import { DashboardSidebar } from "@/components/analytics/sidebar"

interface DashboardLayoutProps {
  children: ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background">
        <DashboardSidebar />
        <div className="flex-1 overflow-auto">{children}</div>
      </div>
    </SidebarProvider>
  )
}

export default DashboardLayout
