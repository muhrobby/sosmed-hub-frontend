import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { SessionTimeoutWarning } from "@/components/session-timeout-warning"
import { ErrorBoundary } from "@/components/ui/error-boundary"
import { Separator } from "@/components/ui/separator"

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* Header with mobile menu trigger */}
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <div className="flex flex-1 items-center gap-2">
            <span className="text-sm font-medium">SOSMED HUB</span>
          </div>
        </header>
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </SidebarInset>
      {/* Session timeout warning - warns 5 minutes before 30-minute session expires */}
      <SessionTimeoutWarning sessionDuration={30} warningBeforeExpiry={5} />
    </SidebarProvider>
  )
}
