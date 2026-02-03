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
import type { User } from "@/types"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface EditUserFormValues {
  email: string
  fullName: string
  password: string
  isActive: boolean
}

interface EditUserDialogProps {
  user: User | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function EditUserDialog({
  user,
  open,
  onOpenChange,
  onSuccess,
}: EditUserDialogProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errors, setErrors] = useState<Partial<Record<keyof EditUserFormValues, string>>>({})

  const form = useForm<EditUserFormValues>({
    defaultValues: {
      email: "",
      fullName: "",
      password: "",
      isActive: true,
    },
  })

  // Load user data when dialog opens
  useEffect(() => {
    if (user && open) {
      form.reset({
        email: user.email || "",
        fullName: user.fullName || "",
        password: "",
        isActive: user.isActive,
      })
      setError(null)
      setErrors({})
    }
  }, [user, open, form])

  const validate = (data: EditUserFormValues): boolean => {
    const newErrors: Partial<Record<keyof EditUserFormValues, string>> = {}

    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      newErrors.email = "Invalid email address"
    } else if (data.email && data.email.length > 255) {
      newErrors.email = "Email must be at most 255 characters"
    }

    if (data.fullName && data.fullName.length > 255) {
      newErrors.fullName = "Full name must be at most 255 characters"
    }

    if (data.password && data.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    } else if (data.password && data.password.length > 128) {
      newErrors.password = "Password must be at most 128 characters"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const onSubmit = async (data: EditUserFormValues) => {
    if (!user) return

    if (!validate(data)) {
      return
    }

    try {
      setLoading(true)
      setError(null)

      await api.users.update(user.id, {
        email: data.email || undefined,
        fullName: data.fullName || undefined,
        password: data.password || undefined,
        isActive: data.isActive,
      })

      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user")
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>
            Update user information for <strong>{user.username}</strong>
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Username</label>
              <Input value={user.username} disabled />
              <p className="text-xs text-muted-foreground">Username cannot be changed</p>
            </div>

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
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="Leave empty to keep current" {...field} maxLength={128} />
                  </FormControl>
                  <FormDescription>
                    Only fill this if you want to change the password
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
                Update User
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
