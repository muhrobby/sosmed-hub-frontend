"use client"

import { useQuery } from "@tanstack/react-query"
import { ExternalLink, Eye, Heart, MessageCircle, Share2, Play } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { api } from "@/lib/api"
import { formatNumber } from "@/lib/utils"
import type { TopVideo } from "@/types"

interface TopVideosProps {
  sort?: "views" | "likes" | "comments" | "shares"
  limit?: number
  storeCode?: string
}

export function TopVideos({ sort = "views", limit = 10, storeCode }: TopVideosProps) {
  const { data, isLoading, error } = useQuery<TopVideo[]>({
    queryKey: ["analytics", "top-videos", sort, limit, storeCode],
    queryFn: () => api.analytics.topVideos(sort, limit, storeCode),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
  })

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Videos</CardTitle>
          <CardDescription>Sorted by {sort}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
            <p className="text-sm text-destructive">Failed to load top videos: {error.message}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Videos</CardTitle>
          <CardDescription>Sorted by {sort}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="h-24 w-24 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  // Check if data is empty
  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Videos</CardTitle>
          <CardDescription>Sorted by {sort}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed">
            <p className="text-sm text-muted-foreground">No data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Top Performing Videos</span>
          <span className="text-sm font-normal text-muted-foreground">
            Top {data.length} by {sort}
          </span>
        </CardTitle>
        <CardDescription>Most engaging content</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.map((video, index) => (
            <div
              key={video.videoId}
              className="group relative flex gap-4 rounded-lg border p-3 transition-colors hover:bg-muted/50"
            >
              {/* Ranking Badge */}
              <div className="absolute -left-2 -top-2 z-10">
                <Badge variant={index < 3 ? "default" : "secondary"} className="size-6 p-0 flex items-center justify-center">
                  {index + 1}
                </Badge>
              </div>

              {/* Video Thumbnail */}
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                {video.coverImageUrl ? (
                  <>
                    <img
                      src={video.coverImageUrl}
                      alt={video.description}
                      className="size-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
                      <Play className="size-8 text-white" fill="white" />
                    </div>
                  </>
                ) : (
                  <div className="flex size-full items-center justify-center">
                    <Play className="size-8 text-muted-foreground" />
                  </div>
                )}
              </div>

              {/* Video Info */}
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                {/* Description */}
                <div className="space-y-1">
                  <p className="line-clamp-2 text-sm font-medium leading-tight">
                    {video.description || "No description"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {video.storeName} • {new Date(video.createTime).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>

                {/* Stats */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Eye className="size-3" />
                    <span className="font-medium">{formatNumber(video.views)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Heart className="size-3" />
                    <span className="font-medium">{formatNumber(video.likes)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="size-3" />
                    <span className="font-medium">{formatNumber(video.comments)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Share2 className="size-3" />
                    <span className="font-medium">{formatNumber(video.shares)}</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="flex shrink-0 items-start">
                <Button
                  size="sm"
                  variant="ghost"
                  className="size-8 p-0"
                  asChild
                >
                  <a
                    href={video.shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open video on TikTok"
                  >
                    <ExternalLink className="size-4" />
                  </a>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
