import { create } from "zustand"
import type { User, UserRole } from "@/types"
import { authCache } from "@/lib/auth-cache"
import authInitManager from "@/lib/auth-init-manager"

interface AuthState {
  user: User | null
  permissions: string[]
  roles: UserRole[]
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  isInitialized: boolean
}

interface AuthActions {
  setUser: (user: User) => void
  logout: () => void
  clearError: () => void
  setInitialized: (initialized: boolean) => void
}

type AuthStore = AuthState & AuthActions

const initialState: AuthState = {
  user: null,
  permissions: [],
  roles: [],
  isAuthenticated: false,
  isLoading: false,
  error: null,
  isInitialized: false,
}

function extractPermissions(userRoles: Array<{
  id: number
  userId: number
  roleId: number
  role: {
    id: number
    name: string
  }
  storeCode: string | null
}>): string[] {
  const roleNames = userRoles.map((userRole) => userRole.role.name)

  const permissionMap: Record<string, string[]> = {
    Admin: [
      "VIEW_ALL_STORES",
      "VIEW_DASHBOARD_ALL",
      "VIEW_AUDIT_LOGS",
      "CREATE_STORE",
      "MANAGE_USERS",
      "TRIGGER_SYNC_ALL",
      "EXPORT_ALL_DATA",
    ],
    Ops: [
      "VIEW_ALL_STORES",
      "VIEW_DASHBOARD_ALL",
      "TRIGGER_SYNC_ALL",
      "EXPORT_ALL_DATA",
    ],
    Store: ["VIEW_OWN_STORE", "VIEW_DASHBOARD_OWN"],
  }

  const permissions: string[] = []
  roleNames.forEach((roleName) => {
    const rolePermissions = permissionMap[roleName] ?? []
    permissions.push(...rolePermissions)
  })

  return [...new Set(permissions)]
}

function transformRoles(userRoles: User["roles"]): UserRole[] {
  return userRoles.map((userRole) => ({
    id: userRole.id,
    name: userRole.role.name,
    storeCode: userRole.storeCode,
  }))
}

export const useAuthStore = create<AuthStore>((set) => ({
  ...initialState,

  setUser: (user: User) =>
    set({
      user,
      roles: transformRoles(user.roles),
      permissions: extractPermissions(user.roles ?? []),
      isAuthenticated: true,
      isLoading: false,
      error: null,
    }),

  logout: () => {
    // Clear auth cache
    authCache.clear('auth:me')

    // Also clear sessionStorage cache if available
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem('auth:me')
      } catch {
        // Ignore sessionStorage errors
      }
    }

    // Reset global auth init manager
    authInitManager.reset()

    return set({
      ...initialState,
      isInitialized: true,
    })
  },

  clearError: () => set({ error: null }),

  setInitialized: (initialized: boolean) =>
    set({
      isInitialized: initialized,
      isLoading: false,
    }),
}))

export const useAuth = () => {
  const {
    user,
    permissions,
    roles,
    isAuthenticated,
    isLoading,
    error,
    isInitialized,
  } = useAuthStore()

  const hasPermission = (permission: string): boolean => {
    return permissions.includes(permission)
  }

  const hasAnyPermission = (requiredPermissions: string[]): boolean => {
    return requiredPermissions.some((permission) => permissions.includes(permission))
  }

  const hasAllPermissions = (requiredPermissions: string[]): boolean => {
    return requiredPermissions.every((permission) => permissions.includes(permission))
  }

  const hasRole = (roleName: string): boolean => {
    return roles.some((role) => role.name === roleName)
  }

  const isAdmin = (): boolean => {
    return hasRole("Admin")
  }

  const isOps = (): boolean => {
    return hasRole("Ops") || isAdmin()
  }

  const isStoreUser = (): boolean => {
    return hasRole("Store") || isOps()
  }

  const getAssignedStores = (): string[] => {
    if (!user) return []
    const storeRole = roles.find((role) => role.name === "Store")
    return storeRole?.storeCode ? [storeRole.storeCode] : []
  }

  const canViewAllStores = (): boolean => {
    return hasPermission("VIEW_ALL_STORES")
  }

  const canViewDashboardAll = (): boolean => {
    return hasPermission("VIEW_DASHBOARD_ALL")
  }

  const canManageUsers = (): boolean => {
    return hasPermission("MANAGE_USERS")
  }

  const canCreateStore = (): boolean => {
    return hasPermission("CREATE_STORE")
  }

  const canTriggerSyncAll = (): boolean => {
    return hasPermission("TRIGGER_SYNC_ALL")
  }

  const canExportAllData = (): boolean => {
    return hasPermission("EXPORT_ALL_DATA")
  }

  const canViewAuditLogs = (): boolean => {
    return hasPermission("VIEW_AUDIT_LOGS")
  }

  const canViewUsers = (): boolean => {
    return hasPermission("VIEW_USERS")
  }

  return {
    user,
    permissions,
    roles,
    isAuthenticated,
    isLoading,
    error,
    isInitialized,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    isAdmin,
    isOps,
    isStoreUser,
    getAssignedStores,
    canViewAllStores,
    canViewDashboardAll,
    canManageUsers,
    canCreateStore,
    canTriggerSyncAll,
    canExportAllData,
    canViewAuditLogs,
    canViewUsers,
  }
}

export type AuthStoreState = ReturnType<typeof useAuthStore>
