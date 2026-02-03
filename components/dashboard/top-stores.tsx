"use client"

import { useQuery } from "@tanstack/react-query"
import { TrendingUp, Users, Eye, Heart, Video } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { api } from "@/lib/api"
import { formatNumber } from "@/lib/utils"
import type { TopStore } from "@/types"

interface TopStoresProps {
  sort?: "followers" | "views" | "engagement"
  limit?: number
  storeCode?: string
}

export function TopStores({ sort = "followers", limit = 10, storeCode }: TopStoresProps) {
  const { data, isLoading, error } = useQuery<TopStore[]>({
    queryKey: ["analytics", "top-stores", sort, limit, storeCode],
    queryFn: () => api.analytics.topStores(sort, limit, storeCode),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
  })

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Stores</CardTitle>
          <CardDescription>Sorted by {sort}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
            <p className="text-sm text-destructive">Failed to load top stores: {error.message}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Stores</CardTitle>
          <CardDescription>Sorted by {sort}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-[200px]" />
                  <Skeleton className="h-3 w-[150px]" />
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
          <CardTitle>Top Performing Stores</CardTitle>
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
          <span>Top Performing Stores</span>
          <span className="text-sm font-normal text-muted-foreground">
            Top {data.length} by {sort}
          </span>
        </CardTitle>
        <CardDescription>Best performing outlets</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">#</TableHead>
              <TableHead>Store</TableHead>
              <TableHead className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Users className="size-3" />
                  Followers
                </div>
              </TableHead>
              <TableHead className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Video className="size-3" />
                  Videos
                </div>
              </TableHead>
              <TableHead className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Eye className="size-3" />
                  Views
                </div>
              </TableHead>
              <TableHead className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Heart className="size-3" />
                  Likes
                </div>
              </TableHead>
              <TableHead className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <TrendingUp className="size-3" />
                  Engagement
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((store, index) => (
              <TableRow key={store.storeCode}>
                <TableCell className="font-medium text-muted-foreground">
                  {index + 1}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="size-8">
                      <AvatarImage src={store.avatarUrl ?? undefined} alt={store.displayName} />
                      <AvatarFallback>
                        {store.storeName.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="font-medium">{store.storeName}</span>
                      <span className="text-xs text-muted-foreground">
                        {store.displayName}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatNumber(store.followers)}
                </TableCell>
                <TableCell className="text-right">
                  {formatNumber(store.videoCount)}
                </TableCell>
                <TableCell className="text-right">
                  {formatNumber(store.totalViews)}
                </TableCell>
                <TableCell className="text-right">
                  {formatNumber(store.totalVideoLikes)}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatNumber(store.engagementScore)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
