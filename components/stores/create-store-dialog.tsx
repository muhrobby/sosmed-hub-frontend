"use client"

import { useState } from "react"
import { useQueryClient, useMutation } from "@tanstack/react-query"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { api } from "@/lib/api"
import { toast } from "sonner"

export function CreateStoreDialog() {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    store_code: "",
    store_name: "",
    pic_name: "",
    pic_contact: "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: (data: typeof formData) => api.stores.create(data),
    onSuccess: () => {
      toast.success("Store created successfully")
      queryClient.invalidateQueries({ queryKey: ["stores"] })
      setOpen(false)
      resetForm()
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create store")
    },
  })

  const resetForm = () => {
    setFormData({
      store_code: "",
      store_name: "",
      pic_name: "",
      pic_contact: "",
    })
    setErrors({})
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}

    // Store code validation
    if (!formData.store_code) {
      newErrors.store_code = "Store code is required"
    } else if (formData.store_code.length < 2) {
      newErrors.store_code = "Store code must be at least 2 characters"
    } else if (formData.store_code.length > 50) {
      newErrors.store_code = "Store code must be at most 50 characters"
    } else if (!/^[a-zA-Z0-9_-]+$/.test(formData.store_code)) {
      newErrors.store_code = "Store code must be alphanumeric with underscores/hyphens"
    }

    // Store name validation
    if (!formData.store_name) {
      newErrors.store_name = "Store name is required"
    } else if (formData.store_name.length < 2) {
      newErrors.store_name = "Store name must be at least 2 characters"
    } else if (formData.store_name.length > 255) {
      newErrors.store_name = "Store name must be at most 255 characters"
    }

    // PIC name validation
    if (!formData.pic_name) {
      newErrors.pic_name = "PIC name is required"
    } else if (formData.pic_name.length < 2) {
      newErrors.pic_name = "PIC name must be at least 2 characters"
    } else if (formData.pic_name.length > 255) {
      newErrors.pic_name = "PIC name must be at most 255 characters"
    }

    // PIC contact validation (optional but has max length)
    if (formData.pic_contact && formData.pic_contact.length > 255) {
      newErrors.pic_contact = "PIC contact must be at most 255 characters"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validate()) {
      createMutation.mutate(formData)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Store
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Store</DialogTitle>
          <DialogDescription>
            Add a new store to the system. After creation, you can connect it to a TikTok account.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="store_code">Store Code</Label>
            <Input
              id="store_code"
              placeholder="STORE001"
              value={formData.store_code}
              onChange={(e) => handleChange("store_code", e.target.value)}
              className={errors.store_code ? "border-destructive" : ""}
              maxLength={50}
              required
            />
            {errors.store_code && (
              <p className="text-sm text-destructive">{errors.store_code}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Unique identifier (2-50 characters, alphanumeric, underscores, hyphens)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="store_name">Store Name</Label>
            <Input
              id="store_name"
              placeholder="Toko Jakarta Pusat"
              value={formData.store_name}
              onChange={(e) => handleChange("store_name", e.target.value)}
              className={errors.store_name ? "border-destructive" : ""}
              maxLength={255}
              required
            />
            {errors.store_name && (
              <p className="text-sm text-destructive">{errors.store_name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="pic_name">PIC Name</Label>
            <Input
              id="pic_name"
              placeholder="John Doe"
              value={formData.pic_name}
              onChange={(e) => handleChange("pic_name", e.target.value)}
              className={errors.pic_name ? "border-destructive" : ""}
              maxLength={255}
              required
            />
            {errors.pic_name && (
              <p className="text-sm text-destructive">{errors.pic_name}</p>
            )}
            <p className="text-xs text-muted-foreground">Person in charge</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pic_contact">PIC Contact (Optional)</Label>
            <Input
              id="pic_contact"
              placeholder="john@example.com"
              value={formData.pic_contact}
              onChange={(e) => handleChange("pic_contact", e.target.value)}
              maxLength={255}
            />
            {errors.pic_contact && (
              <p className="text-sm text-destructive">{errors.pic_contact}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setOpen(false)
                resetForm()
              }}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Creating..." : "Create Store"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
