"use client"

import { Clock, RefreshCw } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useSessionTimeout, formatTimeRemaining } from "@/hooks/use-session-timeout"
import { Progress } from "@/components/ui/progress"
import { useRouter } from "next/navigation"
import { useState } from "react"

interface SessionTimeoutWarningProps {
  /**
   * Total session duration in minutes (should match backend JWT expiry)
   */
  sessionDuration?: number
  /**
   * Minutes before expiry to show warning
   */
  warningBeforeExpiry?: number
}

export function SessionTimeoutWarning({
  sessionDuration = 30,
  warningBeforeExpiry = 5,
}: SessionTimeoutWarningProps) {
  const router = useRouter()
  const [isExtending, setIsExtending] = useState(false)
  
  const {
    showWarning,
    timeRemaining,
    isExpired,
    extendSession,
    dismissWarning,
  } = useSessionTimeout({
    sessionDuration,
    warningBeforeExpiry,
    onExpire: () => {
      router.push("/login?reason=session_expired")
    },
  })
  
  const handleExtendSession = async () => {
    setIsExtending(true)
    try {
      await extendSession()
    } finally {
      setIsExtending(false)
    }
  }
  
  // Calculate progress (percentage of warning time remaining)
  const warningDurationSeconds = warningBeforeExpiry * 60
  const progressValue = Math.max(0, (timeRemaining / warningDurationSeconds) * 100)
  
  // If expired, show expired dialog
  if (isExpired) {
    return (
      <AlertDialog open={true}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10">
              <Clock className="h-8 w-8 text-destructive" />
            </AlertDialogMedia>
            <AlertDialogTitle>Session Expired</AlertDialogTitle>
            <AlertDialogDescription>
              Your session has expired due to inactivity. Please log in again to continue.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => router.push("/login")}>
              Go to Login
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
  }
  
  return (
    <AlertDialog open={showWarning} onOpenChange={(open) => !open && dismissWarning()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-warning/10">
            <Clock className="h-8 w-8 text-warning" />
          </AlertDialogMedia>
          <AlertDialogTitle>Session Expiring Soon</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-4">
              <p>
                Your session will expire in{" "}
                <span className="font-semibold text-foreground">
                  {formatTimeRemaining(timeRemaining)}
                </span>
                . Would you like to extend your session?
              </p>
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Session ending</span>
                  <span>{formatTimeRemaining(timeRemaining)}</span>
                </div>
                <Progress value={progressValue} className="h-2" />
              </div>
              <p className="text-xs text-muted-foreground">
                For security reasons, sessions expire after {sessionDuration} minutes of inactivity.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isExtending}>
            Continue Working
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleExtendSession} disabled={isExtending}>
            {isExtending ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Extending...
              </>
            ) : (
              "Extend Session"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
