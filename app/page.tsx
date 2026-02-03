"use client"

import { useRouter } from "next/navigation"
import { useEffect, useRef } from "react"

import { useAuthStore } from "@/stores/auth-store"
import { routerLogger } from "@/lib/logger"

export default function Home() {
  const router = useRouter()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isInitialized = useAuthStore((state) => state.isInitialized)
  const hasRedirected = useRef(false)

  useEffect(() => {
    // Prevent multiple redirects
    if (hasRedirected.current) return
    
    if (isInitialized) {
      hasRedirected.current = true
      const destination = isAuthenticated ? "/dashboard" : "/login"
      routerLogger.debug('Redirecting', { destination })
      router.push(destination)
    }
  }, [isAuthenticated, isInitialized, router])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="inline-block size-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em]" role="status">
          <span className="!absolute !-m-px !h-px !w-px !overflow-hidden !whitespace-nowrap !border-0 !p-0 ![clip:rect(0,0,0,0)]">
            Loading...
          </span>
        </div>
        <p className="mt-4 text-muted-foreground">Loading...</p>
      </div>
    </div>
  )
}
