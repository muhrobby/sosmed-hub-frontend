"use client"

import React, { useState, useEffect, type ReactNode } from "react"
import { QueryClient, QueryClientProvider as TanStackQueryClientProvider, useIsRestoring } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import type { AxiosError } from "axios"

import { useAuthStore } from "@/stores/auth-store"

interface QueryProviderProps {
  children: ReactNode
}

const STALE_TIME = 5 * 60 * 1000
const GC_TIME = 10 * 60 * 1000
const MAX_RETRIES = 3

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_TIME,
        gcTime: GC_TIME,
        retry: (failureCount, error) => {
          const axiosError = error as AxiosError<{ error?: { code: string } }>

          if (axiosError.response?.status === 401) {
            return false
          }

          if (axiosError.response?.status === 403) {
            return false
          }

          if (axiosError.response?.status === 404) {
            return false
          }

          const errorCode = axiosError.response?.data?.error?.code
          const nonRetryableErrors = ["VALIDATION_ERROR", "DUPLICATE_ERROR", "STORE_EXISTS"]

          if (errorCode && nonRetryableErrors.includes(errorCode)) {
            return false
          }

          return failureCount < MAX_RETRIES
        },
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        refetchOnMount: true,
      },
      mutations: {
        retry: false,
      },
    },
  })
}

let browserQueryClient: QueryClient | undefined = undefined

export function QueryProvider({ children }: QueryProviderProps) {
  const queryClient = useState(() => {
    if (typeof window !== "undefined" && browserQueryClient === undefined) {
      browserQueryClient = createQueryClient()
    }
    return createQueryClient()
  })[0]

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isRestoring = useIsRestoring()

  useEffect(() => {
    if (!isAuthenticated && queryClient) {
      queryClient.clear()
    }
  }, [isAuthenticated, queryClient])

  if (isRestoring) {
    return <>{children}</>
  }

  return (
    <TanStackQueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === "development" && (
        <ReactQueryDevtools
          initialIsOpen={false}
        />
      )}
    </TanStackQueryClientProvider>
  )
}
