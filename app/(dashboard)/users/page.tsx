"use client"

import { useEffect, useState } from "react"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { UserDataTable } from "@/components/users/user-data-table"
import { CreateUserDialog } from "@/components/users/create-user-dialog"
import { api } from "@/lib/api"
import type { User } from "@/types"

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<string>("")
  const [createDialogOpen, setCreateDialogOpen] = useState(false)

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await api.users.list({
        page,
        limit,
        search: search || undefined,
        roleName: roleFilter || undefined,
      })
      setUsers(response.data as User[])
      setTotal(response.pagination.total)
    } catch {
      // Error handled silently - users table will show empty state
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [page, limit, search, roleFilter])

  const handleCreateSuccess = () => {
    setCreateDialogOpen(false)
    fetchUsers()
  }

  const handleUserUpdate = () => {
    fetchUsers()
  }

  const handleUserDelete = () => {
    fetchUsers()
  }

  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage users, roles, and permissions
          </p>
        </div>
        <CreateUserDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          onSuccess={handleCreateSuccess}
        >
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add User
          </Button>
        </CreateUserDialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
          <CardDescription>
            View and manage all users in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UserDataTable
            data={users}
            loading={loading}
            page={page}
            limit={limit}
            total={total}
            search={search}
            roleFilter={roleFilter}
            onPageChange={setPage}
            onLimitChange={setLimit}
            onSearchChange={setSearch}
            onRoleFilterChange={setRoleFilter}
            onUserUpdate={handleUserUpdate}
            onUserDelete={handleUserDelete}
          />
        </CardContent>
      </Card>
    </div>
  )
}
