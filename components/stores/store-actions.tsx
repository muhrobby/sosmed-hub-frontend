"use client"

import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { MoreHorizontal, Copy, Link, RefreshCw, Pencil, Eye } from "lucide-react"
import { useRouter } from "next/navigation"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { TikTokAccountWithMetrics } from "@/types/api"
import { toast } from "sonner"
import { api } from "@/lib/api"
import { EditStoreDialog } from "./edit-store-dialog"

interface StoreActionsProps {
  account: TikTokAccountWithMetrics
}

export function StoreActions({ account }: StoreActionsProps) {
  const [editOpen, setEditOpen] = useState(false)
  const queryClient = useQueryClient()
  const router = useRouter()

  const syncMutation = useMutation({
    mutationFn: () => api.sync.run({ store_code: account.storeCode, job: "all" }),
    onSuccess: () => {
      toast.success(`Sync started for ${account.storeCode}`)
      queryClient.invalidateQueries({ queryKey: ["stores"] })
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to start sync")
    },
  })

  const handleCopyStoreCode = () => {
    navigator.clipboard.writeText(account.storeCode)
    toast.success("Store code copied to clipboard")
  }

  const handleCopyOAuthLink = async () => {
    try {
      const response = await api.auth.getAuthUrl(account.storeCode)
      navigator.clipboard.writeText(response.authUrl)
      toast.success("OAuth link copied to clipboard", {
        description: "Share this link with the store owner to connect their TikTok account",
      })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to get OAuth URL")
    }
  }

  const handleSync = () => {
    syncMutation.mutate()
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => router.push(`/stores/${account.storeCode}`)}>
            <Eye className="mr-2 h-4 w-4" />
            View details
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleCopyStoreCode}>
            <Copy className="mr-2 h-4 w-4" />
            Copy store code
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleCopyOAuthLink}>
            <Link className="mr-2 h-4 w-4" />
            Copy OAuth link
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setEditOpen(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit store
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={handleSync}
            disabled={syncMutation.isPending || account.status === "DISCONNECTED"}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${syncMutation.isPending ? "animate-spin" : ""}`} />
            {syncMutation.isPending ? "Syncing..." : "Sync now"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditStoreDialog
        storeCode={account.storeCode}
        storeName={account.storeName}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </>
  )
}
