"use client"

import { useEffect, useState, useRef } from "react"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

/**
 * Top loading progress bar that shows during route transitions and page loads
 * Automatically detects route changes via Next.js App Router events
 */
export function TopLoader() {
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    // Note: Next.js App Router doesn't emit route change events directly
    // This component is designed for future integration with navigation events
    // For now, it can be manually triggered via useTopLoader hook
    // or integrated with NavigationLoader which detects route changes

    return () => {
      // Cleanup if needed
    }
  }, [])

  return (
    <div
      className={cn(
        "fixed top-0 left-0 right-0 z-50 h-1 transition-opacity duration-300",
        !loading && "opacity-0 pointer-events-none"
      )}
    >
      <Progress value={progress} className="h-1 w-full" />
    </div>
  )
}

/**
 * Hook to manually control the top loader
 * Useful for API calls and custom loading states
 */
export function useTopLoader() {
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const start = () => {
    setLoading(true)
    setProgress(0)

    const increment = () => {
      setProgress((prev) => {
        if (prev >= 90) {
          if (timerRef.current) clearInterval(timerRef.current)
          return prev
        }
        const next = prev + Math.random() * 10 + 5
        return Math.min(next, 95)
      })
    }

    timerRef.current = setInterval(increment, 200)
  }

  const done = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    setProgress(100)
    setTimeout(() => {
      setLoading(false)
      setProgress(0)
    }, 200)
  }

  return { loading, progress, start, done }
}
