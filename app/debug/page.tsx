"use client"

import { useEffect, useState } from "react"
import { useAuthStore } from "@/stores/auth-store"

interface ApiTestResponse {
  success?: boolean
  data?: unknown
  error?: string
}

export default function DebugPage() {
  const authState = useAuthStore()
  const [apiTest, setApiTest] = useState<ApiTestResponse | null>(null)

  useEffect(() => {
    const testApi = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user-auth/me`, {
          credentials: "include",
        })
        const data = await response.json()
        setApiTest(data)
      } catch (error) {
        setApiTest({ error: String(error) })
      }
    }
    testApi()
  }, [])

  return (
    <div className="p-8 space-y-4">
      <h1 className="text-2xl font-bold">Debug Auth State</h1>
      
      <div className="border p-4 rounded">
        <h2 className="font-semibold mb-2">Auth Store State:</h2>
        <pre className="text-xs overflow-auto">{JSON.stringify(authState, null, 2)}</pre>
      </div>

      <div className="border p-4 rounded">
        <h2 className="font-semibold mb-2">API Test (/user-auth/me):</h2>
        <pre className="text-xs overflow-auto">{JSON.stringify(apiTest, null, 2)}</pre>
      </div>

      <div className="border p-4 rounded">
        <h2 className="font-semibold mb-2">Document Cookies:</h2>
        <pre className="text-xs">{document.cookie || "(no cookies)"}</pre>
      </div>
    </div>
  )
}
