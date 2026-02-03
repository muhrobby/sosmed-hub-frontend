"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { api } from "@/lib/api"
import { useAuthStore } from "@/stores/auth-store"
import { authLogger } from "@/lib/logger"

interface UseSessionTimeoutOptions {
  /**
   * Total session duration in minutes (default: 30)
   * This should match your backend JWT expiry
   */
  sessionDuration?: number
  /**
   * When to show warning before session expires (in minutes, default: 5)
   */
  warningBeforeExpiry?: number
  /**
   * Callback when session is about to expire
   */
  onWarning?: () => void
  /**
   * Callback when session has expired
   */
  onExpire?: () => void
}

interface SessionTimeoutState {
  showWarning: boolean
  timeRemaining: number // in seconds
  isExpired: boolean
}

export function useSessionTimeout({
  sessionDuration = 30,
  warningBeforeExpiry = 5,
  onWarning,
  onExpire,
}: UseSessionTimeoutOptions = {}) {
  const { isAuthenticated, logout } = useAuthStore()
  const [state, setState] = useState<SessionTimeoutState>({
    showWarning: false,
    timeRemaining: sessionDuration * 60,
    isExpired: false,
  })

  const lastActivityRef = useRef<number>(0) // Will be set in effect
  const warningShownRef = useRef<boolean>(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  
  const sessionDurationMs = sessionDuration * 60 * 1000
  const warningThresholdMs = warningBeforeExpiry * 60 * 1000
  
  // Reset activity timestamp on user interaction
  const resetActivity = useCallback(() => {
    lastActivityRef.current = Date.now()
    warningShownRef.current = false
    setState((prev) => ({
      ...prev,
      showWarning: false,
      isExpired: false,
      timeRemaining: sessionDuration * 60,
    }))
    authLogger.debug("Session activity reset")
  }, [sessionDuration])
  
  // Extend session by calling refresh endpoint
  const extendSession = useCallback(async () => {
    try {
      authLogger.debug("Extending session...")
      await api.auth.refresh()
      resetActivity()
      authLogger.debug("Session extended successfully")
      return true
    } catch (error) {
      if (error instanceof Error) {
        authLogger.error("Failed to extend session", {
          message: error.message,
          name: error.name,
        })
      } else {
        authLogger.error("Failed to extend session", { error })
      }
      setState((prev) => ({ ...prev, isExpired: true, showWarning: false }))
      return false
    }
  }, [resetActivity])
  
  // Handle session expiration
  const handleExpire = useCallback(() => {
    authLogger.debug("Session expired")
    setState((prev) => ({ ...prev, isExpired: true, showWarning: false }))
    onExpire?.()
    logout()
  }, [logout, onExpire])
  
  // Dismiss warning without extending (user can continue working)
  const dismissWarning = useCallback(() => {
    setState((prev) => ({ ...prev, showWarning: false }))
  }, [])
  
  useEffect(() => {
    if (!isAuthenticated) {
      return
    }

    // Initialize activity timestamp on mount
    if (lastActivityRef.current === 0) {
      lastActivityRef.current = Date.now()
    }

    // Track user activity
    const activityEvents = ["mousedown", "keydown", "touchstart", "scroll"]

    const handleActivity = () => {
      // Only reset if not in warning state
      if (!state.showWarning) {
        lastActivityRef.current = Date.now()
      }
    }

    activityEvents.forEach((event) => {
      window.addEventListener(event, handleActivity, { passive: true })
    })
    
    // Check session status every second
    timerRef.current = setInterval(() => {
      const now = Date.now()
      const elapsed = now - lastActivityRef.current
      const remaining = Math.max(0, sessionDurationMs - elapsed)
      const remainingSeconds = Math.ceil(remaining / 1000)
      
      // Session expired
      if (remaining <= 0) {
        handleExpire()
        return
      }
      
      // Show warning if within threshold
      if (remaining <= warningThresholdMs && !warningShownRef.current) {
        warningShownRef.current = true
        setState((prev) => ({
          ...prev,
          showWarning: true,
          timeRemaining: remainingSeconds,
        }))
        onWarning?.()
        authLogger.debug("Session warning triggered", { remainingSeconds })
      }
      
      // Update remaining time if warning is shown
      if (state.showWarning || remaining <= warningThresholdMs) {
        setState((prev) => ({
          ...prev,
          timeRemaining: remainingSeconds,
        }))
      }
    }, 1000)
    
    return () => {
      activityEvents.forEach((event) => {
        window.removeEventListener(event, handleActivity)
      })
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [
    isAuthenticated,
    sessionDurationMs,
    warningThresholdMs,
    handleExpire,
    onWarning,
    state.showWarning,
  ])
  
  return {
    ...state,
    extendSession,
    dismissWarning,
    resetActivity,
  }
}

/**
 * Format seconds to MM:SS display
 */
export function formatTimeRemaining(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, "0")}`
}
