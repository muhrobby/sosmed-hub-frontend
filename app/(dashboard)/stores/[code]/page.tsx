"use client"

import { useParams } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { ArrowLeft, RefreshCw } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { TikTokProfile } from "@/components/stores/tiktok-profile"
import { StoreTrendChart } from "@/components/stores/store-trend-chart"
import { VideoDataTable } from "@/components/stores/video-data-table"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { toast } from "sonner"
import { useState } from "react"

export default function StoreDetailPage() {
  const params = useParams()
  const storeCode = params.code as string
  const [isSyncing, setIsSyncing] = useState(false)

  // Fetch store details
  const { data: store, isLoading: storeLoading, error: storeError } = useQuery({
    queryKey: ["store", storeCode],
    queryFn: () => api.stores.get(storeCode),
  })

  // Fetch user stats (30 days)
  const { data: userStats, isLoading: userStatsLoading } = useQuery({
    queryKey: ["userStats", storeCode],
    queryFn: () => api.stores.getUserStats(storeCode, 30),
  })

  // Fetch video stats (30 days)
  const { data: videoStats, isLoading: videoStatsLoading, refetch: refetchVideos } = useQuery({
    queryKey: ["videoStats", storeCode],
    queryFn: () => api.stores.getVideoStats(storeCode, 30),
  })

  // Handle sync single store
  const handleSync = async () => {
    try {
      setIsSyncing(true)
      await api.sync.run({ store_code: storeCode, job: "all" })
      toast.success("Sync started successfully", {
        description: `Syncing data for ${store?.storeName || storeCode}`,
      })
      // Refetch data after 3 seconds
      setTimeout(() => {
        refetchVideos()
      }, 3000)
    } catch (error) {
      toast.error("Failed to start sync", {
        description: error instanceof Error ? error.message : "Unknown error occurred",
      })
    } finally {
      setIsSyncing(false)
    }
  }

  if (storeError) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        <Alert variant="destructive">
          <AlertDescription>
            Failed to load store details. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  const latestUserStat = userStats && Array.isArray(userStats) ? userStats[0] : undefined

  return (
    <div className="flex-1 space-y-6 p-4 pt-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/stores">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            {storeLoading ? (
              <Skeleton className="h-8 w-48" />
            ) : (
              <>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {store?.storeName}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {latestUserStat?.displayName || storeCode}
                </p>
              </>
            )}
          </div>
        </div>
        <Button onClick={handleSync} disabled={isSyncing} size="sm">
          <RefreshCw className={`mr-2 h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">{isSyncing ? "Syncing..." : "Sync Now"}</span>
          <span className="sm:hidden">{isSyncing ? "Syncing" : "Sync"}</span>
        </Button>
      </div>

      {/* TikTok Profile Card */}
      <TikTokProfile
        store={store}
        userStats={userStats}
        isLoading={storeLoading || userStatsLoading}
      />

      {/* Trend Chart */}
      <StoreTrendChart
        data={userStats || []}
        isLoading={userStatsLoading}
      />

      {/* Video Stats Table */}
      <VideoDataTable
        data={videoStats || []}
        isLoading={videoStatsLoading}
        storeCode={storeCode}
      />
    </div>
  )
}
