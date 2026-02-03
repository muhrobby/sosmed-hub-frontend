"use client"

import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"
import { api } from "@/lib/api"
import { toast } from "sonner"

export function SyncAllButton() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const syncAllMutation = useMutation({
    mutationFn: () => api.sync.run({ job: "all" }),
    onSuccess: () => {
      toast.success("Sync started for all stores", {
        description: "This may take several minutes to complete",
      })
      queryClient.invalidateQueries({ queryKey: ["stores"] })
      setOpen(false)
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to start sync")
    },
  })

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="default" disabled={syncAllMutation.isPending}>
          <RefreshCw className={`mr-2 h-4 w-4 ${syncAllMutation.isPending ? "animate-spin" : ""}`} />
          {syncAllMutation.isPending ? "Syncing..." : "Sync All"}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Sync All Stores</AlertDialogTitle>
          <AlertDialogDescription>
            This will trigger a data sync for all connected TikTok accounts. The process includes:
            <ul className="mt-2 list-inside list-disc space-y-1">
              <li>User profile statistics</li>
              <li>Video performance data</li>
              <li>Engagement metrics</li>
            </ul>
            <p className="mt-2">
              This operation may take several minutes to complete. Are you sure you want to proceed?
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault()
              syncAllMutation.mutate()
            }}
            disabled={syncAllMutation.isPending}
          >
            {syncAllMutation.isPending ? "Starting Sync..." : "Start Sync"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
