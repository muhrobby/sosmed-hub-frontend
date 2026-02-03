"use client"

import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { columns } from "@/components/stores/columns"
import { DataTable } from "@/components/stores/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RefreshCw, Search } from "lucide-react"
import { useState } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { AccountStatus, TikTokAccountWithMetrics } from "@/types/api"
import { CreateStoreDialog } from "@/components/stores/create-store-dialog"
import { SyncAllButton } from "@/components/stores/sync-all-button"
import { ExportOAuthLinksButton } from "@/components/stores/export-oauth-links-button"

export default function StoresPage() {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<"all" | AccountStatus>("all")
  const [page, setPage] = useState(1)
  const limit = 20

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["stores", "list", page, limit, search, status],
    queryFn: () => api.stores.listTikTokAccounts({ page, limit, search, status }),
  })

  const handleSearch = (value: string) => {
    setSearch(value)
    setPage(1) // Reset to first page on search
  }

  const handleStatusChange = (value: string) => {
    setStatus(value as "all" | AccountStatus)
    setPage(1) // Reset to first page on filter change
  }

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-[250px]" />
          <Skeleton className="h-10 w-[150px]" />
        </div>
        <Skeleton className="h-[600px] w-full" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
        <Card className="border-destructive/50 bg-destructive/10">
          <CardHeader>
            <CardTitle className="text-destructive">Error Loading Stores</CardTitle>
            <CardDescription className="text-destructive/80">
              {error instanceof Error ? error.message : "Failed to load stores"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => refetch()} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Stores</h1>
          <p className="text-muted-foreground">
            Manage TikTok accounts and store connections
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => refetch()} variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <SyncAllButton />
          <ExportOAuthLinksButton />
          <CreateStoreDialog />
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by store code, name, or username..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={status} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="CONNECTED">Connected</SelectItem>
                <SelectItem value="DISCONNECTED">Disconnected</SelectItem>
                <SelectItem value="TOKEN_EXPIRED">Token Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">
            {data?.pagination.total || 0} Store{data?.pagination.total !== 1 ? "s" : ""}
          </CardTitle>
          <CardDescription>
            Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, data?.pagination.total || 0)} of {data?.pagination.total || 0} stores
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable<TikTokAccountWithMetrics> columns={columns} data={data?.data || []} />

          {/* Pagination Info */}
          {data && data.pagination.totalPages > 1 && (
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-t pt-4">
              <div className="text-sm text-muted-foreground">
                Page {page} of {data.pagination.totalPages}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page >= data.pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
