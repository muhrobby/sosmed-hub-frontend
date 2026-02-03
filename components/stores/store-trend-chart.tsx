"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import type { UserStats } from "@/types"
import { formatNumber } from "@/lib/utils"

interface StoreTrendChartProps {
  data: UserStats[]
  isLoading: boolean
}

export function StoreTrendChart({ data, isLoading }: StoreTrendChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[350px] w-full" />
        </CardContent>
      </Card>
    )
  }

  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance Trend</CardTitle>
          <CardDescription>Last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-[350px] items-center justify-center rounded-lg border border-dashed">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">No trend data available</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Reverse data to show oldest to newest (left to right)
  const chartData = [...data].reverse().map((stat) => ({
    date: new Date(stat.snapshotDate).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    followers: stat.followerCount,
    likes: stat.likesCount,
    videos: stat.videoCount,
  }))

  // Calculate min/max for better Y-axis scaling
  const allValues = chartData.flatMap(d => [d.followers, d.likes, d.videos])
  const minValue = Math.min(...allValues)
  const maxValue = Math.max(...allValues)
  
  // Add padding, with special handling for flat data
  const range = maxValue - minValue
  const yAxisPadding = range > 0 ? range * 0.1 : Math.max(maxValue * 0.2, 1)
  
  const yDomain: [number, number] = [
    Math.max(0, Math.floor(minValue - yAxisPadding)),
    Math.ceil(maxValue + yAxisPadding)
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance Trend</CardTitle>
        <CardDescription>Last 30 days - Followers, Likes, and Videos</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
            <XAxis
              dataKey="date"
              className="text-xs"
              tick={{ fill: "#6b7280" }}
              stroke="#9ca3af"
            />
            <YAxis
              className="text-xs"
              tick={{ fill: "#6b7280" }}
              stroke="#9ca3af"
              tickFormatter={(value) => formatNumber(value)}
              domain={yDomain}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
              labelStyle={{ color: "hsl(var(--foreground))" }}
              formatter={(value: number) => formatNumber(value)}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="followers"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ r: 4, fill: "#3b82f6" }}
              activeDot={{ r: 6 }}
              name="Followers"
            />
            <Line
              type="monotone"
              dataKey="likes"
              stroke="#ec4899"
              strokeWidth={3}
              dot={{ r: 4, fill: "#ec4899" }}
              activeDot={{ r: 6 }}
              name="Total Likes"
            />
            <Line
              type="monotone"
              dataKey="videos"
              stroke="#22c55e"
              strokeWidth={3}
              dot={{ r: 4, fill: "#22c55e" }}
              activeDot={{ r: 6 }}
              name="Videos"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
