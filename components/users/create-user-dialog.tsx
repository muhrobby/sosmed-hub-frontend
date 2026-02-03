"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { Loader2 } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { api } from "@/lib/api"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface CreateUserFormValues {
  username: string
  email: string
  fullName: string
  password: string
  isActive: boolean
}

interface CreateUserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  children?: React.ReactNode
}

export function CreateUserDialog({
  open,
  onOpenChange,
  onSuccess,
  children,
}: CreateUserDialogProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errors, setErrors] = useState<Partial<Record<keyof CreateUserFormValues, string>>>({})

  const form = useForm<CreateUserFormValues>({
    defaultValues: {
      username: "",
      email: "",
      fullName: "",
      password: "",
      isActive: true,
    },
  })

  const validate = (data: CreateUserFormValues): boolean => {
    const newErrors: Partial<Record<keyof CreateUserFormValues, string>> = {}

    if (!data.username || data.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters"
    } else if (data.username.length > 50) {
      newErrors.username = "Username must be at most 50 characters"
    }

    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      newErrors.email = "Invalid email address"
    } else if (data.email && data.email.length > 255) {
      newErrors.email = "Email must be at most 255 characters"
    }

    if (data.fullName && data.fullName.length > 255) {
      newErrors.fullName = "Full name must be at most 255 characters"
    }

    if (!data.password || data.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    } else if (data.password.length > 128) {
      newErrors.password = "Password must be at most 128 characters"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const onSubmit = async (data: CreateUserFormValues) => {
    if (!validate(data)) {
      return
    }
    
    try {
      setLoading(true)
      setError(null)
      
      await api.users.create({
        username: data.username,
        email: data.email || undefined,
        fullName: data.fullName || undefined,
        password: data.password,
        isActive: data.isActive,
      })
      
      form.reset()
      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user")
    } finally {
      setLoading(false)
    }
  }

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset()
      setError(null)
      setErrors({})
    }
  }, [open, form])

  return (
    <>
      {children && (
        <div onClick={() => onOpenChange(true)}>{children}</div>
      )}
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create New User</DialogTitle>
            <DialogDescription>
              Add a new user to the system. You can assign roles after creation.
            </DialogDescription>
          </DialogHeader>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username *</FormLabel>
                    <FormControl>
                      <Input placeholder="johndoe" {...field} maxLength={50} required />
                    </FormControl>
                    {errors.username && (
                      <p className="text-sm text-destructive">{errors.username}</p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="john@example.com" {...field} maxLength={255} />
                    </FormControl>
                    {errors.email && (
                      <p className="text-sm text-destructive">{errors.email}</p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} maxLength={255} />
                    </FormControl>
                    {errors.fullName && (
                      <p className="text-sm text-destructive">{errors.fullName}</p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password *</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} maxLength={128} required />
                    </FormControl>
                    <FormDescription>
                      Minimum 6 characters
                    </FormDescription>
                    {errors.password && (
                      <p className="text-sm text-destructive">{errors.password}</p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Active</FormLabel>
                      <FormDescription>
                        User can log in and access the system
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create User
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  )
}
