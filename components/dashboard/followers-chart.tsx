"use client"

import { TrendingUp } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart"
import { api } from "@/lib/api"
import type { FollowersTrend } from "@/types"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts"

const chartConfig = {
  followers: {
    label: "Followers",
    color: "hsl(var(--chart-1))",
  },
  likes: {
    label: "Likes",
    color: "hsl(var(--chart-2))",
  },
} as const

interface FollowersChartProps {
  days?: number
  storeCode?: string
}

export function FollowersChart({ days = 30, storeCode }: FollowersChartProps) {
  const { data, isLoading, error } = useQuery<FollowersTrend>({
    queryKey: ["analytics", "followers-trend", days, storeCode],
    queryFn: () => api.analytics.followersTrend(days, storeCode),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  })

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Followers Trend</CardTitle>
          <CardDescription>{days} days overview</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex min-h-[300px] items-center justify-center rounded-lg border border-destructive/50 bg-destructive/10 p-4">
            <p className="text-sm text-destructive">Failed to load data: {error.message}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Calculate growth
  const calculateGrowth = (data: FollowersTrend | undefined): { followers: number; likes: number } | null => {
    if (!data || data.length < 2) return null
    const first = data[0]
    const last = data[data.length - 1]
    const followersGrowth = ((last.followers - first.followers) / first.followers) * 100
    const likesGrowth = ((last.likes - first.likes) / first.likes) * 100
    return { followers: followersGrowth, likes: likesGrowth }
  }

  const growth = calculateGrowth(data)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Followers Trend</CardTitle>
            <CardDescription>Last {days} days overview</CardDescription>
          </div>
          {growth && (
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="size-4 text-primary" />
              <span className="font-medium text-primary">
                +{growth.followers.toFixed(1)}%
              </span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="h-8 w-32 animate-pulse rounded bg-muted" />
          </div>
        ) : !data || data.length === 0 ? (
          <div className="flex min-h-[300px] items-center justify-center rounded-lg border border-dashed p-4">
            <p className="text-sm text-muted-foreground">No data available</p>
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
            <LineChart data={data}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="date"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
                }}
                className="text-xs"
              />
              <YAxis
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => {
                  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`
                  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`
                  return value.toString()
                }}
                className="text-xs"
              />
              <ChartTooltip
                cursor={true}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => {
                      const date = new Date(value as string)
                      return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
                    }}
                    formatter={(value, name) => {
                      const num = value as number
                      return num.toLocaleString()
                    }}
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent />} />
              <Line
                type="monotone"
                dataKey="followers"
                stroke="var(--color-followers)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="likes"
                stroke="var(--color-likes)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
