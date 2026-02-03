"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { ArrowUpDown } from "lucide-react"
import { TikTokAccountWithMetrics } from "@/types/api"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { formatNumber } from "@/lib/utils"
import { StoreActions } from "./store-actions"

export const columns: ColumnDef<TikTokAccountWithMetrics>[] = [
  {
    accessorKey: "avatarUrl",
    header: "Avatar",
    cell: ({ row }) => {
      const account = row.original
      return (
        <Avatar className="h-10 w-10">
          <AvatarImage src={account.avatarUrl || undefined} alt={account.displayName} />
          <AvatarFallback>
            {account.storeName.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )
    },
  },
  {
    accessorKey: "storeCode",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Store Code
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => <div className="font-medium">{row.getValue("storeCode")}</div>,
  },
  {
    accessorKey: "storeName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Store Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  },
  {
    accessorKey: "displayName",
    header: "TikTok Username",
    cell: ({ row }) => {
      const displayName = row.getValue<string | null>("displayName")
      const account = row.original

      if (!displayName && account.status === "DISCONNECTED") {
        return (
          <div className="flex items-center gap-2 text-muted-foreground">
            <span>@</span>
            <span className="italic">Not connected</span>
          </div>
        )
      }

      return (
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">@</span>
          {displayName || "Unknown"}
        </div>
      )
    },
  },
  {
    accessorKey: "followers",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Followers
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <div className="text-right font-medium">
        {formatNumber(row.getValue("followers"))}
      </div>
    ),
    meta: {
      hideOnMobile: true,
    },
  },
  {
    accessorKey: "videoCount",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Videos
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <div className="text-right">
        {formatNumber(row.getValue("videoCount"))}
      </div>
    ),
    meta: {
      hideOnMobile: true,
    },
  },
  {
    accessorKey: "totalViews",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Total Views
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <div className="text-right">
        {formatNumber(row.getValue("totalViews"))}
      </div>
    ),
    meta: {
      hideOnMobile: true,
    },
  },
  {
    accessorKey: "totalVideoLikes",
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
    cell: ({ row }) => (
      <div className="text-right">
        {formatNumber(row.getValue("totalVideoLikes"))}
      </div>
    ),
    meta: {
      hideOnMobile: true,
    },
  },
  {
    accessorKey: "engagementRate",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Engagement
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <div className="text-right">
        {row.getValue<number>("engagementRate").toFixed(2)}%
      </div>
    ),
    meta: {
      hideOnMobile: true,
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.getValue("status")} />,
  },
  {
    id: "actions",
    cell: ({ row }) => <StoreActions account={row.original} />,
  },
]
