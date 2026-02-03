"use client"

import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { toast } from "sonner"

import { api } from "@/lib/api"
import { useAuthStore } from "@/stores/auth-store"
import type { User } from "@/types"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Loader2, AlertCircle } from "lucide-react"
import { authLogger } from "@/lib/logger"

type LoginFormData = {
  username: string
  password: string
}

/**
 * Transform API login response roles to User roles format
 * API returns: { name: string, storeCode: string | null }[]
 * User expects: { id, userId, roleId, role: { id, name }, storeCode }[]
 */
function transformLoginRoles(
  loginRoles: Array<{ name: string; storeCode: string | null }>
): User["roles"] {
  return loginRoles.map((role, index) => ({
    id: index + 1,
    userId: 0, // Will be set when we have full user data
    roleId: index + 1,
    role: {
      id: index + 1,
      name: role.name,
    },
    storeCode: role.storeCode,
  }))
}

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter()
  const setUser = useAuthStore((state) => state.setUser)
  const [formData, setFormData] = useState<LoginFormData>({
    username: "",
    password: "",
  })
  const [errors, setErrors] = useState<Partial<Record<keyof LoginFormData, string>>>(
    {}
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [rateLimitSeconds, setRateLimitSeconds] = useState<number | null>(null)

  // Countdown timer for rate limit
  useEffect(() => {
    if (rateLimitSeconds && rateLimitSeconds > 0) {
      const timer = setTimeout(() => {
        setRateLimitSeconds(rateLimitSeconds - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else if (rateLimitSeconds === 0) {
      setRateLimitSeconds(null)
    }
  }, [rateLimitSeconds])

  const validate = (data: LoginFormData): boolean => {
    const newErrors: Partial<Record<keyof LoginFormData, string>> = {}

    if (!data.username.trim()) {
      newErrors.username = "Username is required"
    } else if (data.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters"
    } else if (data.username.length > 50) {
      newErrors.username = "Username must be 50 characters or less"
    }

    if (!data.password) {
      newErrors.password = "Password is required"
    } else if (data.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    } else if (data.password.length > 128) {
      newErrors.password = "Password is too long (max 128 characters)"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (field: keyof LoginFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate(formData)) {
      return
    }

    setIsSubmitting(true)
    try {
      const response = await api.auth.login(formData)
      
      authLogger.debug('Login successful', { username: response.user.username })
      
      // Transform API response to User type
      const user: User = {
        id: response.user.id,
        username: response.user.username,
        email: response.user.email,
        fullName: response.user.fullName,
        isActive: true,
        lastLoginAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        roles: transformLoginRoles(response.user.roles),
      }
      
      setUser(user)
      
      toast.success("Login successful", {
        description: `Welcome back, ${user.fullName || user.username}!`,
      })
      
      authLogger.debug('Redirecting to dashboard...')
      
      // Use window.location.href for full page reload to ensure cookies are available in middleware
      window.location.href = "/dashboard"
    } catch (error) {
      const message = error instanceof Error ? error.message : "Login failed"

      // Log full error for debugging
      if (error instanceof Error) {
        authLogger.error('Login failed', {
          message,
          name: error.name,
          stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
        })
      } else {
        authLogger.error('Login failed', { error, message })
      }

      // Additional axios-specific error logging for debugging
      if (error instanceof Error && 'isAxiosError' in error) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const axiosError = error as any
        authLogger.debug('Axios error details', {
          responseStatus: axiosError.response?.status,
          responseData: axiosError.response?.data,
          responseHeaders: axiosError.response?.headers,
        })
      }

      // Check if rate limited
      const isRateLimited = message.includes("Too many requests") || message.includes("try again")
      
      if (isRateLimited) {
        // Extract seconds from message like "Please try again in 51 seconds"
        const match = message.match(/(\d+)\s+seconds?/)
        const seconds = match ? parseInt(match[1]) : null
        
        if (seconds) {
          setRateLimitSeconds(seconds)
        }
        
        toast.error("Too Many Login Attempts", {
          description: seconds 
            ? `Please wait ${seconds} seconds before trying again. This is a security measure.`
            : message,
          duration: seconds ? seconds * 1000 : 5000,
        })
      } else {
        toast.error("Login failed", {
          description: message,
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={handleSubmit}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Login to your account</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Enter your username and password to login
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="username">Username</FieldLabel>
          <Input
            id="username"
            type="text"
            placeholder="Enter your username"
            value={formData.username}
            onChange={(e) => handleChange("username", e.target.value)}
            disabled={isSubmitting}
            autoComplete="username"
            maxLength={50}
            required
          />
          {errors.username && (
            <p className="text-destructive mt-1 text-sm">
              {errors.username}
            </p>
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={(e) => handleChange("password", e.target.value)}
            disabled={isSubmitting}
            autoComplete="current-password"
            maxLength={128}
            required
          />
          {errors.password && (
            <p className="text-destructive mt-1 text-sm">
              {errors.password}
            </p>
          )}
        </Field>
        <Field>
          <Button 
            type="submit" 
            className="w-full" 
            disabled={isSubmitting || rateLimitSeconds !== null && rateLimitSeconds > 0}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Logging in...
              </>
            ) : rateLimitSeconds && rateLimitSeconds > 0 ? (
              <>
                <AlertCircle className="mr-2 size-4" />
                Wait {rateLimitSeconds}s
              </>
            ) : (
              "Login"
            )}
          </Button>
        </Field>
        
        {rateLimitSeconds && rateLimitSeconds > 0 && (
          <div className="rounded-md border border-yellow-200 bg-yellow-50 p-3 dark:border-yellow-900 dark:bg-yellow-950">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 size-4 text-yellow-600 dark:text-yellow-500" />
              <div className="text-sm text-yellow-800 dark:text-yellow-200">
                <p className="font-medium">Rate limit active</p>
                <p className="text-xs text-yellow-700 dark:text-yellow-300">
                  Too many failed login attempts. Please wait {rateLimitSeconds} seconds.
                </p>
              </div>
            </div>
          </div>
        )}
      </FieldGroup>
    </form>
  )
}
