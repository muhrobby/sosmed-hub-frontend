"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Download, Loader2 } from "lucide-react"
import { api } from "@/lib/api"
import { toast } from "sonner"
import { TikTokAccountWithMetrics, AccountStatus } from "@/types/api"

interface ExportData {
  storeCode: string
  storeName: string
  picName: string
  picContact: string | null
  displayName: string
  status: AccountStatus
  oauthUrl: string
}

export function ExportOAuthLinksButton() {
  const [isExporting, setIsExporting] = useState(false)

  // Fetch all stores with pagination to get OAuth URLs
  const { data: allData, isLoading } = useQuery({
    queryKey: ["stores", "export-oauth"],
    queryFn: async () => {
      const allStores: ExportData[] = []
      let page = 1
      const limit = 100
      let hasMore = true

      // Fetch all pages
      while (hasMore) {
        const response = await api.stores.listTikTokAccounts({ page, limit })
        const stores = response.data

        // Get OAuth URL for each store
        for (const store of stores) {
          try {
            const authResponse = await api.auth.getAuthUrl(store.storeCode)
            allStores.push({
              storeCode: store.storeCode,
              storeName: store.storeName,
              picName: "-", // Not available in TikTokAccountWithMetrics
              picContact: "-",
              displayName: store.displayName || "-",
              status: store.status,
              oauthUrl: authResponse.authUrl,
            })
          } catch {
            // If getting OAuth URL fails, still include the store with empty URL
            allStores.push({
              storeCode: store.storeCode,
              storeName: store.storeName,
              picName: "-",
              picContact: "-",
              displayName: store.displayName || "-",
              status: store.status,
              oauthUrl: "-",
            })
          }
        }

        hasMore = page < response.pagination.totalPages
        page++
      }

      return allStores
    },
    enabled: isExporting,
    refetchOnWindowFocus: false,
  })

  const handleExport = async () => {
    setIsExporting(true)
  }

  // Export when data is loaded
  if (isExporting && allData && !isLoading) {
    const exportToCSV = (data: ExportData[]) => {
      // CSV header
      const headers = [
        "Store Code",
        "Store Name",
        "PIC Name",
        "PIC Contact",
        "TikTok Username",
        "Status",
        "OAuth Link",
      ]

      // CSV rows
      const rows = data.map((item) => [
        item.storeCode,
        item.storeName,
        item.picName,
        item.picContact || "",
        item.displayName,
        item.status,
        item.oauthUrl,
      ])

      // Convert to CSV string
      const csvContent = [
        headers.join(","),
        ...rows.map((row) =>
          row.map((cell) => {
            // Escape quotes and wrap in quotes if contains comma or quote
            const cellStr = String(cell)
            if (cellStr.includes(",") || cellStr.includes('"') || cellStr.includes("\n")) {
              return `"${cellStr.replace(/"/g, '""')}"`
            }
            return cellStr
          }).join(",")
        ),
      ].join("\n")

      // Add BOM for Excel compatibility with UTF-8
      const BOM = "\uFEFF"
      const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `stores-oauth-links-${new Date().toISOString().split("T")[0]}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }

    exportToCSV(allData)
    setIsExporting(false)
    toast.success("Export successful", {
      description: `Exported ${allData.length} stores with OAuth links`,
    })
  }

  return (
    <Button
      onClick={handleExport}
      disabled={isExporting || isLoading}
      variant="outline"
    >
      {isExporting || isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Exporting...
        </>
      ) : (
        <>
          <Download className="mr-2 h-4 w-4" />
          Export OAuth Links
        </>
      )}
    </Button>
  )
}
