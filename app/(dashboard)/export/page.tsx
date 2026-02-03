"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileDown, FileUp } from "lucide-react"
import { ExportSection } from "@/components/export/export-section"
import { ImportSection } from "@/components/export/import-section"

export default function ExportPage() {
  const [activeTab, setActiveTab] = useState("export")

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
      <div className="mb-2">
        <h1 className="text-2xl font-bold sm:text-3xl">Export & Import Data</h1>
        <p className="text-muted-foreground">
          Export your data to Excel/CSV or import stores from templates
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="export" className="gap-2">
            <FileDown className="h-4 w-4" />
            <span className="hidden sm:inline">Export Data</span>
            <span className="sm:hidden">Export</span>
          </TabsTrigger>
          <TabsTrigger value="import" className="gap-2">
            <FileUp className="h-4 w-4" />
            <span className="hidden sm:inline">Import Stores</span>
            <span className="sm:hidden">Import</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="export" className="space-y-4">
          <ExportSection />
        </TabsContent>

        <TabsContent value="import" className="space-y-4">
          <ImportSection />
        </TabsContent>
      </Tabs>
    </div>
  )
}
