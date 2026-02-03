"use client"

import { useEffect, useState, Suspense } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { Progress } from "@/components/ui/progress"

/**
 * Top navigation loading bar that shows during route transitions
 * Works with Next.js App Router navigation events
 */
function NavigationLoaderInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let timer: NodeJS.Timeout

    const startLoading = () => {
      setLoading(true)
      setProgress(0)

      // Simulate progress
      const increment = () => {
        setProgress((prev) => {
          if (prev >= 90) return prev
          const next = prev + Math.random() * 10 + 5
          return Math.min(next, 95)
        })
      }

      timer = setInterval(increment, 100)
    }

    const completeLoading = () => {
      if (timer) clearInterval(timer)
      setProgress(100)
      setTimeout(() => {
        setLoading(false)
        setProgress(0)
      }, 200)
    }

    // Show loader immediately on route change
    startLoading()

    // Hide loader after a short delay (simulating page load)
    const timeoutId = setTimeout(() => {
      completeLoading()
    }, 300 + Math.random() * 200)

    return () => {
      if (timer) clearInterval(timer)
      clearTimeout(timeoutId)
    }
  }, [pathname, searchParams])

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-50 h-1 transition-opacity duration-200 ${
        !loading ? "opacity-0 pointer-events-none" : ""
      }`}
    >
      <Progress value={progress} className="h-1 w-full" />
    </div>
  )
}

/**
 * Wrapper component with Suspense boundary for useSearchParams
 */
export function NavigationLoader() {
  return (
    <Suspense fallback={null}>
      <NavigationLoaderInner />
    </Suspense>
  )
}
