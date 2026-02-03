"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, ExternalLink, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { VideoStats, VideoDelta } from "@/types"
import { formatNumber, formatDate } from "@/lib/utils"
import Image from "next/image"

type VideoWithDelta = VideoStats & { delta: VideoDelta }

interface DeltaBadgeProps {
  value: number
}

function DeltaBadge({ value }: DeltaBadgeProps) {
  if (value === 0) {
    return (
      <Badge variant="secondary" className="ml-1 gap-1">
        <Minus className="h-3 w-3" />
        0
      </Badge>
    )
  }

  if (value > 0) {
    return (
      <Badge variant="default" className="ml-1 gap-1 bg-green-500 hover:bg-green-600">
        <TrendingUp className="h-3 w-3" />
        +{formatNumber(value)}
      </Badge>
    )
  }

  return (
    <Badge variant="destructive" className="ml-1 gap-1">
      <TrendingDown className="h-3 w-3" />
      {formatNumber(value)}
    </Badge>
  )
}

export const videoColumns: ColumnDef<VideoWithDelta>[] = [
  {
    accessorKey: "coverImageUrl",
    header: "Video",
    cell: ({ row }) => {
      const video = row.original
      return (
        <div className="relative h-20 w-14 overflow-hidden rounded-md bg-muted">
          {video.coverImageUrl ? (
            <Image
              src={video.coverImageUrl}
              alt={video.description.substring(0, 50)}
              fill
              className="object-cover"
              sizes="56px"
              loading="lazy"
              quality={75}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
              No Image
            </div>
          )}
        </div>
      )
    },
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => {
      const description = row.getValue("description") as string
      const truncated = description.length > 80 ? description.substring(0, 80) + "..." : description
      return (
        <div className="max-w-md">
          <p className="text-sm" title={description}>
            {truncated}
          </p>
        </div>
      )
    },
  },
  {
    accessorKey: "viewCount",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Views
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const video = row.original
      return (
        <div className="flex items-center">
          {formatNumber(video.viewCount)}
          <DeltaBadge value={video.delta.views} />
        </div>
      )
    },
  },
  {
    accessorKey: "likeCount",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Likes
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const video = row.original
      return (
        <div className="flex items-center">
          {formatNumber(video.likeCount)}
          <DeltaBadge value={video.delta.likes} />
        </div>
      )
    },
  },
  {
    accessorKey: "commentCount",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Comments
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const video = row.original
      return (
        <div className="flex items-center">
          {formatNumber(video.commentCount)}
          <DeltaBadge value={video.delta.comments} />
        </div>
      )
    },
  },
  {
    accessorKey: "shareCount",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Shares
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const video = row.original
      return (
        <div className="flex items-center">
          {formatNumber(video.shareCount)}
          <DeltaBadge value={video.delta.shares} />
        </div>
      )
    },
  },
  {
    accessorKey: "createTime",
    header: "Posted",
    cell: ({ row }) => {
      const createTime = row.getValue("createTime") as string
      return (
        <div className="text-sm text-muted-foreground">
          {formatDate(createTime)}
        </div>
      )
    },
  },
  {
    id: "actions",
    header: "Link",
    cell: ({ row }) => {
      const video = row.original
      return (
        <Button
          variant="ghost"
          size="sm"
          asChild
        >
          <a
            href={video.shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2"
          >
            <ExternalLink className="h-4 w-4" />
            Open
          </a>
        </Button>
      )
    },
  },
]
