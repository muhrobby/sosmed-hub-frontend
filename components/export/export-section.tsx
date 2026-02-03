"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Download, FileSpreadsheet, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { downloadFile } from "@/lib/api"
import type { ExportFormat } from "@/types"

export function ExportSection() {
  const [isExporting, setIsExporting] = useState("")
  const [format, setFormat] = useState<ExportFormat>("xlsx")

  const handleExport = async (type: string, exportFormat: ExportFormat) => {
    setIsExporting(type)
    try {
      let url = ""
      let filename = ""

      switch (type) {
        case "stores":
          url = `/admin/export/stores?format=${exportFormat}`
          filename = `stores-export.${exportFormat}`
          break
        case "user-stats":
          // Last 30 days by default
          const endDate = new Date().toISOString().split("T")[0]
          const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0]
          url = `/admin/export/user-stats?format=${exportFormat}&start_date=${startDate}&end_date=${endDate}`
          filename = `user-stats-last-30-days.${exportFormat}`
          break
        case "video-stats":
          // Last 30 days by default
          const endDate2 = new Date().toISOString().split("T")[0]
          const startDate2 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0]
          url = `/admin/export/video-stats?format=${exportFormat}&start_date=${startDate2}&end_date=${endDate2}`
          filename = `video-stats-last-30-days.${exportFormat}`
          break
      }

      downloadFile(url, filename)
      
      toast.success("Export started", {
        description: "Your download will begin shortly",
      })
    } catch (error) {
      toast.error("Export failed", {
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setIsExporting("")
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {/* Export Stores */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Export Stores
          </CardTitle>
          <CardDescription>
            All store information and TikTok metrics
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="stores-format">Format</Label>
            <Select
              value={format}
              onValueChange={(value) => setFormat(value as ExportFormat)}
            >
              <SelectTrigger id="stores-format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="xlsx">Excel (.xlsx)</SelectItem>
                <SelectItem value="csv">CSV (.csv)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            onClick={() => handleExport("stores", format)}
            disabled={isExporting === "stores"}
            className="w-full"
          >
            {isExporting === "stores" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Export
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Export User Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Export User Stats
          </CardTitle>
          <CardDescription>
            Followers, likes & videos (Last 30 days)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="user-stats-format">Format</Label>
            <Select
              value={format}
              onValueChange={(value) => setFormat(value as ExportFormat)}
            >
              <SelectTrigger id="user-stats-format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="xlsx">Excel (.xlsx)</SelectItem>
                <SelectItem value="csv">CSV (.csv)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            onClick={() => handleExport("user-stats", format)}
            disabled={isExporting === "user-stats"}
            className="w-full"
          >
            {isExporting === "user-stats" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Export
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Export Video Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Export Video Stats
          </CardTitle>
          <CardDescription>
            Video performance metrics (Last 30 days)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="video-stats-format">Format</Label>
            <Select
              value={format}
              onValueChange={(value) => setFormat(value as ExportFormat)}
            >
              <SelectTrigger id="video-stats-format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="xlsx">Excel (.xlsx)</SelectItem>
                <SelectItem value="csv">CSV (.csv)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            onClick={() => handleExport("video-stats", format)}
            disabled={isExporting === "video-stats"}
            className="w-full"
          >
            {isExporting === "video-stats" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Export
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
