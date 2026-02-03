"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { UserActions } from "./user-actions"
import type { User } from "@/types"

type UserRole = User["roles"][number]

export const userColumns = (
  onEdit: (user: User) => void,
  onDelete: (user: User) => void
): ColumnDef<User>[] => [
  {
    accessorKey: "username",
    header: "Username",
    cell: ({ row }) => {
      return (
        <div className="font-medium">
          {row.original.username}
        </div>
      )
    },
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => {
      return (
        <div className="text-sm text-muted-foreground">
          {row.original.email || "-"}
        </div>
      )
    },
  },
  {
    accessorKey: "fullName",
    header: "Full Name",
    cell: ({ row }) => {
      return (
        <div>
          {row.original.fullName || "-"}
        </div>
      )
    },
  },
  {
    accessorKey: "roles",
    header: "Roles",
    cell: ({ row }) => {
      const roles = row.original.roles || []
      if (roles.length === 0) {
        return <span className="text-muted-foreground text-sm">No roles</span>
      }
      return (
        <div className="flex flex-wrap gap-1">
          {roles.map((userRole: UserRole, index: number) => {
            // Handle both API response format and local User format
            const roleName = userRole.role?.name || 'Unknown'
            const storeCode = userRole.storeCode
            const key = `${roleName}-${storeCode || "global"}-${index}`
            
            return (
              <Badge
                key={key}
                variant={roleName === "Admin" ? "default" : "secondary"}
                className="text-xs"
              >
                {roleName}
                {storeCode && ` (${storeCode})`}
              </Badge>
            )
          })}
        </div>
      )
    },
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => {
      const isActive = row.original.isActive
      return (
        <Badge variant={isActive ? "default" : "destructive"}>
          {isActive ? "Active" : "Inactive"}
        </Badge>
      )
    },
  },
  {
    accessorKey: "lastLoginAt",
    header: "Last Login",
    cell: ({ row }) => {
      const lastLogin = row.original.lastLoginAt
      if (!lastLogin) return <span className="text-muted-foreground text-sm">Never</span>
      
      const date = new Date(lastLogin)
      return (
        <div className="text-sm">
          {date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      )
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      return (
        <UserActions
          user={row.original}
          onEdit={() => onEdit(row.original)}
          onDelete={() => onDelete(row.original)}
        />
      )
    },
  },
]
