"use client"

import { StatsCards } from "@/components/dashboard/stats-cards"
import { FollowersChart } from "@/components/dashboard/followers-chart"
import { VideoChart } from "@/components/dashboard/video-chart"
import { TopStores } from "@/components/dashboard/top-stores"
import { TopVideos } from "@/components/dashboard/top-videos"
import { SyncHealthStatus } from "@/components/dashboard/sync-health"
import { useAuthStore } from "@/stores/auth-store"

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user)

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
      <div className="mb-2">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user.fullName ?? user.username}!
        </p>
      </div>

      {/* Stats Cards */}
      <StatsCards />

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <FollowersChart days={30} />
        <VideoChart days={30} />
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TopStores sort="followers" limit={10} />
        <TopVideos sort="views" limit={10} />
      </div>

      {/* Sync Health Status */}
      <SyncHealthStatus />
    </div>
  )
}
