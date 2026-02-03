"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Users, Heart, Video, UserPlus, Calendar, CheckCircle2 } from "lucide-react"
import { formatNumber, formatDate } from "@/lib/utils"
import type { StoreDetail, UserStats } from "@/types"

interface TikTokProfileProps {
  store?: StoreDetail
  userStats?: UserStats[]
  isLoading: boolean
}

export function TikTokProfile({ store, userStats, isLoading }: TikTokProfileProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-7 w-48" />
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-6">
            <Skeleton className="h-24 w-24 rounded-full" />
            <div className="flex-1 space-y-4">
              <Skeleton className="h-8 w-64" />
              <div className="grid gap-4 md:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!store) {
    return null
  }

  const latestStats = userStats?.[0]
  const statusColor = {
    CONNECTED: "bg-green-500",
    DISCONNECTED: "bg-gray-500",
    TOKEN_EXPIRED: "bg-orange-500",
  }[store.accountStatus] || "bg-gray-500"

  const statusLabel = {
    CONNECTED: "Connected",
    DISCONNECTED: "Disconnected",
    TOKEN_EXPIRED: "Token Expired",
  }[store.accountStatus] || store.accountStatus

  return (
    <Card>
      <CardHeader>
        <CardTitle>TikTok Account Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          {/* Avatar & Basic Info */}
          <div className="flex flex-col items-center gap-3">
            <Avatar className="h-24 w-24">
              <AvatarImage src={latestStats?.avatarUrl || undefined} alt={latestStats?.displayName} />
              <AvatarFallback className="text-2xl">
                {latestStats?.displayName?.slice(0, 2).toUpperCase() || store.storeCode.slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="text-center">
              <p className="font-semibold">{latestStats?.displayName || "N/A"}</p>
              <p className="text-sm text-muted-foreground">{store.storeCode}</p>
            </div>
            <Badge className={statusColor}>{statusLabel}</Badge>
          </div>

          {/* Stats Grid */}
          <div className="flex-1">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Followers */}
              <div className="flex items-start gap-3 rounded-lg border p-4">
                <div className="rounded-full bg-blue-100 p-2 dark:bg-blue-900">
                  <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Followers</p>
                  <p className="text-2xl font-bold">
                    {latestStats ? formatNumber(latestStats.followerCount) : "N/A"}
                  </p>
                </div>
              </div>

              {/* Following */}
              <div className="flex items-start gap-3 rounded-lg border p-4">
                <div className="rounded-full bg-purple-100 p-2 dark:bg-purple-900">
                  <UserPlus className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Following</p>
                  <p className="text-2xl font-bold">
                    {latestStats ? formatNumber(latestStats.followingCount) : "N/A"}
                  </p>
                </div>
              </div>

              {/* Likes */}
              <div className="flex items-start gap-3 rounded-lg border p-4">
                <div className="rounded-full bg-pink-100 p-2 dark:bg-pink-900">
                  <Heart className="h-4 w-4 text-pink-600 dark:text-pink-400" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Total Likes</p>
                  <p className="text-2xl font-bold">
                    {latestStats ? formatNumber(latestStats.likesCount) : "N/A"}
                  </p>
                </div>
              </div>

              {/* Videos */}
              <div className="flex items-start gap-3 rounded-lg border p-4">
                <div className="rounded-full bg-green-100 p-2 dark:bg-green-900">
                  <Video className="h-4 w-4 text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Videos</p>
                  <p className="text-2xl font-bold">
                    {latestStats ? formatNumber(latestStats.videoCount) : "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Additional Info */}
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
              {store.connectedAt && (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Connected: {formatDate(store.connectedAt)}</span>
                </div>
              )}
              {store.lastSyncAt && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Last Sync: {formatDate(store.lastSyncAt)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
