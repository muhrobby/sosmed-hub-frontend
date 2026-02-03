"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileUp, Download, Upload } from "lucide-react"
import { toast } from "sonner"
import { downloadFile } from "@/lib/api"

export function ImportSection() {
  const handleDownloadTemplate = () => {
    try {
      downloadFile("/admin/export/template/stores", "store-import-template.xlsx")
      toast.success("Template downloaded", {
        description: "Fill the template and upload it back to import stores",
      })
    } catch (error) {
      toast.error("Failed to download template", {
        description: error instanceof Error ? error.message : "Unknown error",
      })
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    toast.info("Import feature coming soon", {
      description: "File validation and import will be implemented in next phase",
    })
  }

  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Step 1: Download Import Template
          </CardTitle>
          <CardDescription>
            Download the Excel template with the required format for importing stores
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleDownloadTemplate} className="w-full sm:w-auto">
            <FileUp className="mr-2 h-4 w-4" />
            Download Template
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Step 2: Upload Filled Template
          </CardTitle>
          <CardDescription>
            Upload the filled Excel file to import stores into the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              className="hidden"
              id="import-file"
            />
            <Button asChild variant="outline" className="w-full sm:w-auto">
              <label htmlFor="import-file" className="cursor-pointer">
                <FileUp className="mr-2 h-4 w-4" />
                Choose File
              </label>
            </Button>
            <p className="text-sm text-muted-foreground">
              Only .xlsx and .xls files are supported
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/50">
        <CardHeader>
          <CardTitle className="text-base">Import Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>• Store Code must be unique and follow format (e.g., STORE001, A301)</p>
          <p>• Store Name is required and should be descriptive</p>
          <p>• All fields marked as Required in the template must be filled</p>
          <p>• Existing stores with same Store Code will be skipped</p>
        </CardContent>
      </Card>
    </div>
  )
}
