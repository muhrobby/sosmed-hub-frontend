"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { api } from "@/lib/api"
import { useAuthStore } from "@/stores/auth-store"
import { User } from "@/types"
import { Loader2 } from "lucide-react"
import { authLogger } from "@/lib/logger"
import { authCache } from "@/lib/auth-cache"
import authInitManager from "@/lib/auth-init-manager"

interface AuthProviderProps {
  children: React.ReactNode
}

/**
 * Transform /user-auth/me response to User type
 */
function transformMeResponse(meData: {
  id: number
  username: string
  email: string
  fullName: string
  isActive: boolean
  lastLoginAt: string
  roles: Array<{ name: string; storeCode: string | null }>
  permissions: string[]
  assignedStores: string[]
}): User {
  return {
    id: meData.id,
    username: meData.username,
    email: meData.email || null,
    fullName: meData.fullName || null,
    isActive: meData.isActive,
    lastLoginAt: meData.lastLoginAt || null,
    createdAt: new Date().toISOString(),
    roles: meData.roles.map((role, index) => ({
      id: index + 1,
      userId: meData.id,
      roleId: index + 1,
      role: {
        id: index + 1,
        name: role.name,
      },
      storeCode: role.storeCode,
    })),
  }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { setUser, logout, setInitialized, isInitialized, isAuthenticated } = useAuthStore()
  const [isLoading, setIsLoading] = useState(true)
  const [retryAfter, setRetryAfter] = useState<number | null>(null)

  authLogger.debug('AuthProvider render', { 
    isLoading, 
    isInitialized, 
    isAuthenticated, 
    pathname,
    managerState: authInitManager.getState()
  })

  useEffect(() => {
    const initializeAuth = async (retryCount = 0): Promise<void> => {
      // GLOBAL SINGLETON CHECK - use atomic method to prevent race conditions
      if (!authInitManager.tryStartInitialize()) {
        const state = authInitManager.getState()
        authLogger.debug('Auth initialization blocked by global manager', state)
        setIsLoading(false)
        return
      }

      // Skip if already initialized in store
      if (isInitialized) {
        authLogger.debug('Already initialized in store, skipping')
        authInitManager.finishInitialize()
        setIsLoading(false)
        return
      }

      authLogger.debug('Starting auth initialization...', { retryCount })

      try {
        // Check cache first to avoid repeated API calls
        const CACHE_KEY = 'auth:me'

        // Try in-memory cache first
        let cachedUser = authCache.get<User>(CACHE_KEY)

        // If not in memory, try sessionStorage (survives page refreshes)
        if (!cachedUser && typeof window !== 'undefined') {
          try {
            const sessionData = sessionStorage.getItem(CACHE_KEY)
            if (sessionData) {
              const parsed = JSON.parse(sessionData)
              // Check if still valid (30 second TTL)
              if (parsed.timestamp && Date.now() - parsed.timestamp < 30000) {
                const userFromSession = parsed.data as User
                cachedUser = userFromSession
                // Also populate in-memory cache
                authCache.set(CACHE_KEY, userFromSession, 30000)
                authLogger.debug('Using sessionStorage cached user data', { username: userFromSession.username })
              } else {
                // Expired, remove from sessionStorage
                sessionStorage.removeItem(CACHE_KEY)
              }
            }
          } catch {
            // Ignore sessionStorage errors
          }
        }

        if (cachedUser) {
          authLogger.debug('Using cached user data', { username: cachedUser.username })
          setUser(cachedUser)
          authInitManager.finishInitialize()
          setInitialized(true)
          setIsLoading(false)
          return
        }

        // Try to get current user from /user-auth/me
        authLogger.debug('Fetching user data from API...')
        const meData = await api.auth.me()
        authLogger.debug('User data received', { username: meData.username })

        if (meData && meData.id) {
          const user = transformMeResponse(meData)
          authLogger.debug('Setting user in store', { username: user.username })
          setUser(user)

          // Cache the user data for 30 seconds
          authCache.set(CACHE_KEY, user, 30000)

          // Also store in sessionStorage for page refresh resilience
          if (typeof window !== 'undefined') {
            try {
              sessionStorage.setItem(CACHE_KEY, JSON.stringify({
                data: user,
                timestamp: Date.now()
              }))
            } catch {
              // Ignore sessionStorage errors
            }
          }
        } else {
          authLogger.debug('No valid user data, logging out')
          logout()
        }
      } catch (error) {
        // Log error with useful information
        if (error instanceof Error) {
          authLogger.error('Auth check failed', {
            message: error.message,
            name: error.name,
          })
        } else {
          authLogger.error('Auth check failed', { error })
        }

        // Check if it's a rate limit error
        if (error instanceof Error && error.message.includes('Too many requests')) {
          const match = error.message.match(/(\d+)\s+seconds/)
          const waitSeconds = match ? parseInt(match[1]) : 5

          // Exponential backoff: wait 2^retryCount seconds, capped at waitSeconds
          const backoffTime = Math.min(Math.pow(2, retryCount), waitSeconds)

          authLogger.warn('Rate limited, will retry after backoff', {
            retryCount,
            backoffTime,
            waitSeconds
          })

          // Don't give up immediately - retry with exponential backoff
          if (retryCount < 3) {
            authInitManager.finishInitialize()
            setTimeout(() => {
              initializeAuth(retryCount + 1)
            }, backoffTime * 1000)
            return
          }

          // Max retries reached, show retry after message
          setRetryAfter(waitSeconds)
        }

        logout()

        // Redirect to login if on protected route
        const protectedPaths = ["/dashboard", "/stores", "/users", "/settings", "/export"]
        const isProtected = protectedPaths.some((path) => pathname.startsWith(path))

        if (isProtected) {
          authLogger.debug('Redirecting to login from protected path', { pathname })
          router.push("/login")
        }
      } finally {
        authLogger.debug('Auth initialization complete')
        authInitManager.finishInitialize()
        setInitialized(true)
        setIsLoading(false)
      }
    }

    initializeAuth()

    // Cleanup function
    return () => {
      authLogger.debug('AuthProvider cleanup')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Empty deps - run ONLY ONCE on mount

  // Show loading state while checking auth
  if (isLoading && !isInitialized) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="flex flex-col items-center gap-4 max-w-md text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading...</p>
          {retryAfter && (
            <div className="mt-4 p-4 border border-yellow-500 bg-yellow-50 rounded-lg">
              <p className="text-sm text-yellow-800">
                Rate limit exceeded. Please wait {retryAfter} seconds before trying again.
              </p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return <>{children}</>
}
