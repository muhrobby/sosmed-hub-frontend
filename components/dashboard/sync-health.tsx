"use client"

import { useQuery } from "@tanstack/react-query"
import {
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Activity,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"
import type { SyncHealth } from "@/types"

interface SyncHealthProps {
  storeCode?: string
}

export function SyncHealthStatus({ storeCode }: SyncHealthProps) {
  const { data, isLoading, error } = useQuery<SyncHealth>({
    queryKey: ["analytics", "sync-health", storeCode],
    queryFn: () => api.analytics.syncHealth(storeCode),
    staleTime: 2 * 60 * 1000, // 2 minutes (more frequent for health monitoring)
    refetchOnWindowFocus: true,
    refetchInterval: 60 * 1000, // Refresh every minute
  })

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="size-5" />
            Sync Health Status
          </CardTitle>
          <CardDescription>Last 24 hours overview</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
            <p className="text-sm text-destructive">Failed to load sync health: {error.message}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="size-5" />
            Sync Health Status
          </CardTitle>
          <CardDescription>Last 24 hours overview</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="size-5" />
            Sync Health Status
          </CardTitle>
          <CardDescription>Last 24 hours overview</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed">
            <p className="text-sm text-muted-foreground">No data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const { last24Hours, accountStatus } = data

  // Calculate totals and percentages
  const totalSyncs = last24Hours.success + last24Hours.failed + last24Hours.skipped + last24Hours.running
  const successRate = totalSyncs > 0 ? (last24Hours.success / totalSyncs) * 100 : 0
  const totalAccounts = accountStatus.needReconnect + accountStatus.hasError
  const healthyAccounts = totalSyncs - totalAccounts

  // Determine overall health status
  const getHealthStatus = () => {
    if (successRate >= 95 && accountStatus.needReconnect === 0 && accountStatus.hasError === 0) {
      return { status: "excellent", color: "text-green-500", label: "Excellent" }
    } else if (successRate >= 85 && accountStatus.hasError < 5) {
      return { status: "good", color: "text-blue-500", label: "Good" }
    } else if (successRate >= 70) {
      return { status: "warning", color: "text-yellow-500", label: "Needs Attention" }
    } else {
      return { status: "critical", color: "text-red-500", label: "Critical" }
    }
  }

  const health = getHealthStatus()

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="size-5" />
              Sync Health Status
            </CardTitle>
            <CardDescription>Last 24 hours overview</CardDescription>
          </div>
          <div className={cn("flex items-center gap-2 text-sm font-medium", health.color)}>
            {health.status === "excellent" && <CheckCircle2 className="size-5" />}
            {health.status === "good" && <CheckCircle2 className="size-5" />}
            {health.status === "warning" && <AlertTriangle className="size-5" />}
            {health.status === "critical" && <AlertCircle className="size-5" />}
            {health.label}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Sync Operations Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">Sync Operations</h4>
            <span className="text-sm text-muted-foreground">{totalSyncs} total</span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Success Rate</span>
              <span className="font-medium">{successRate.toFixed(1)}%</span>
            </div>
            <Progress value={successRate} className="h-2" />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {/* Success */}
            <div className="flex items-center gap-2 rounded-lg border p-3">
              <CheckCircle2 className="size-4 shrink-0 text-green-500" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-muted-foreground">Success</p>
                <p className="text-lg font-bold">{last24Hours.success}</p>
              </div>
            </div>

            {/* Failed */}
            <div className="flex items-center gap-2 rounded-lg border p-3">
              <XCircle className="size-4 shrink-0 text-red-500" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-muted-foreground">Failed</p>
                <p className="text-lg font-bold">{last24Hours.failed}</p>
              </div>
            </div>

            {/* Skipped */}
            <div className="flex items-center gap-2 rounded-lg border p-3">
              <AlertCircle className="size-4 shrink-0 text-yellow-500" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-muted-foreground">Skipped</p>
                <p className="text-lg font-bold">{last24Hours.skipped}</p>
              </div>
            </div>

            {/* Running */}
            <div className="flex items-center gap-2 rounded-lg border p-3">
              <Clock className="size-4 shrink-0 text-blue-500" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-muted-foreground">Running</p>
                <p className="text-lg font-bold">{last24Hours.running}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Account Status Section */}
        <div className="space-y-3 border-t pt-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">Account Status</h4>
            <span className="text-sm text-muted-foreground">
              {totalAccounts} issues detected
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Need Reconnect */}
            <div
              className={cn(
                "flex items-center justify-between rounded-lg border p-4",
                accountStatus.needReconnect > 0 && "border-yellow-500/50 bg-yellow-500/10"
              )}
            >
              <div className="flex items-center gap-3">
                <AlertTriangle
                  className={cn(
                    "size-5",
                    accountStatus.needReconnect > 0 ? "text-yellow-500" : "text-muted-foreground"
                  )}
                />
                <div>
                  <p className="text-sm font-medium">Need Reconnect</p>
                  <p className="text-xs text-muted-foreground">Token expired</p>
                </div>
              </div>
              <span className="text-2xl font-bold">{accountStatus.needReconnect}</span>
            </div>

            {/* Has Error */}
            <div
              className={cn(
                "flex items-center justify-between rounded-lg border p-4",
                accountStatus.hasError > 0 && "border-red-500/50 bg-red-500/10"
              )}
            >
              <div className="flex items-center gap-3">
                <XCircle
                  className={cn(
                    "size-5",
                    accountStatus.hasError > 0 ? "text-red-500" : "text-muted-foreground"
                  )}
                />
                <div>
                  <p className="text-sm font-medium">Has Error</p>
                  <p className="text-xs text-muted-foreground">Sync failed</p>
                </div>
              </div>
              <span className="text-2xl font-bold">{accountStatus.hasError}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
