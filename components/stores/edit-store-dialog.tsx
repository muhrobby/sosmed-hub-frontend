"use client"

import { useState, useEffect } from "react"
import { useQueryClient, useMutation } from "@tanstack/react-query"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { api } from "@/lib/api"
import { toast } from "sonner"

interface EditStoreDialogProps {
  storeCode: string
  storeName: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditStoreDialog({
  storeCode,
  storeName,
  open,
  onOpenChange,
}: EditStoreDialogProps) {
  const [formData, setFormData] = useState({
    store_name: storeName,
    pic_name: "",
    pic_contact: "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const queryClient = useQueryClient()

  // Reset form when dialog opens with new data
  useEffect(() => {
    if (open) {
      setFormData({
        store_name: storeName,
        pic_name: "",
        pic_contact: "",
      })
      setErrors({})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, storeName])

  const updateMutation = useMutation({
    mutationFn: (data: typeof formData) => api.stores.update(storeCode, data),
    onSuccess: () => {
      toast.success("Store updated successfully")
      queryClient.invalidateQueries({ queryKey: ["stores"] })
      onOpenChange(false)
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update store")
    },
  })

  const validate = () => {
    const newErrors: Record<string, string> = {}

    // Store name validation
    if (!formData.store_name) {
      newErrors.store_name = "Store name is required"
    } else if (formData.store_name.length < 2) {
      newErrors.store_name = "Store name must be at least 2 characters"
    } else if (formData.store_name.length > 255) {
      newErrors.store_name = "Store name must be at most 255 characters"
    }

    // PIC name validation (optional but if provided must be valid)
    if (formData.pic_name && formData.pic_name.length > 255) {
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
      // Only send non-empty fields
      const updateData: Partial<typeof formData> = {}
      if (formData.store_name) updateData.store_name = formData.store_name
      if (formData.pic_name) updateData.pic_name = formData.pic_name
      if (formData.pic_contact) updateData.pic_contact = formData.pic_contact

      updateMutation.mutate(updateData as typeof formData)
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Store</DialogTitle>
          <DialogDescription>
            Update store information for {storeCode}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Store Code</Label>
            <Input value={storeCode} disabled className="bg-muted" />
            <p className="text-xs text-muted-foreground">Store code cannot be changed</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit_store_name">Store Name</Label>
            <Input
              id="edit_store_name"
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
            <Label htmlFor="edit_pic_name">PIC Name (Optional)</Label>
            <Input
              id="edit_pic_name"
              placeholder="Leave empty to keep unchanged"
              value={formData.pic_name}
              onChange={(e) => handleChange("pic_name", e.target.value)}
              className={errors.pic_name ? "border-destructive" : ""}
              maxLength={255}
            />
            {errors.pic_name && (
              <p className="text-sm text-destructive">{errors.pic_name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit_pic_contact">PIC Contact (Optional)</Label>
            <Input
              id="edit_pic_contact"
              placeholder="Leave empty to keep unchanged"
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
              onClick={() => onOpenChange(false)}
              disabled={updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Updating..." : "Update Store"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
