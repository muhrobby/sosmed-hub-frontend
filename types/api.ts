export type ApiResponse<T> = {
  success: boolean
  data: T
  message?: string
  error?: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
}

export type ApiPaginatedResponse<T> = {
  success: boolean
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  count?: number
}

export type ApiCountResponse<T> = {
  success: boolean
  data: T[]
  count: number
}

export type ApiSyncResponse = {
  success: boolean
  data: {
    success: boolean
    storesProcessed: number
    storesSucceeded: number
    storesFailed: number
    storesSkipped: number
  }
}

export type ApiImportResponse = {
  success: boolean
  data: {
    totalRows: number
    successCount: number
    errorCount: number
    skippedCount: number
    errors?: Array<{
      row: number
      field: string
      message: string
    }>
  }
}

export type ApiImportValidateResponse = {
  success: boolean
  data: {
    validRows: number
    invalidRows: number
    errors?: Array<{
      row: number
      field: string
      message: string
    }>
    warnings?: Array<{
      row: number
      field: string
      message: string
    }>
  }
}

export type ApiRolesResponse = {
  success: boolean
  data: Role[]
}

export type ApiRoleAssignResponse = {
  success: boolean
  message: string
  data: {
    roles: UserRole[]
  }
}

export type ApiDeleteResponse = {
  success: boolean
  message: string
}

export type ApiLogoutResponse = {
  success: boolean
  message: string
}

export type ApiRefreshResponse = {
  success: boolean
  data: {
    expiresIn: number
  }
}

export type ApiChangePasswordResponse = {
  success: boolean
  message: string
}

export type ApiUpdateProfileResponse = {
  success: boolean
  data: User
  message: string
}

export type ApiAuthUrlResponse = {
  success: boolean
  authUrl: string
  state: string
}

export type ApiAuditLogSummaryResponse = {
  success: boolean
  data: {
    totalEvents: number
    successfulEvents: number
    failedEvents: number
    byAction: Record<string, number>
    topUsers: Array<{
      userId: number
      username: string
      actionCount: number
    }>
  }
}

export type ApiAuditLogResourcesResponse = {
  success: boolean
  data: string[]
}

export type ApiLoginResponse = {
  success: boolean
  data: {
    user: {
      id: number
      username: string
      email: string | null
      fullName: string | null
      roles: Array<{
        name: string
        storeCode: string | null
      }>
    }
    expiresIn: number
  }
}

export type ApiUser = ApiLoginResponse["data"]

export type ApiMe = ApiResponse<{
  id: number
  username: string
  email: string
  fullName: string
  isActive: boolean
  lastLoginAt: string
  roles: UserRole[]
  permissions: string[]
  assignedStores: string[]
}>

export type Role = {
  id: number
  name: string
  description: string
  permissions: string[]
}

export type UserRole = {
  id?: number
  name: string
  storeCode: string | null
}

export type User = {
  id: number
  username: string
  email: string | null
  fullName: string | null
  isActive: boolean
  lastLoginAt: string | null
  createdAt: string
  updatedAt?: string
  roles: Array<{
    id: number
    userId: number
    roleId: number
    role: {
      id: number
      name: string
    }
    storeCode: string | null
  }>
}

export type Store = {
  storeCode: string
  storeName: string
  picName: string
  picContact: string | null
  createdAt: string
  accountStatus: AccountStatus
  connectedAt: string | null
  lastSyncAt: string | null
}

export type StoreDetail = Store

export type TikTokAccount = {
  id: number
  storeCode: string
  platform: string
  hasValidToken: boolean
  accountIdentifier: string
  lastSyncAt: string | null
  createdAt: string
  updatedAt: string
}

export type TikTokAccountWithMetrics = {
  storeCode: string
  storeName: string
  displayName: string
  avatarUrl: string | null
  followers: number
  profileLikes: number
  videoCount: number
  totalViews: number
  totalVideoLikes: number
  totalComments: number
  totalShares: number
  engagementRate: number
  status: AccountStatus
}

export type UserStats = {
  snapshotDate: string
  storeCode: string
  openId: string
  displayName: string
  followerCount: number
  followingCount: number
  likesCount: number
  videoCount: number
  avatarUrl: string | null
}

export type VideoStats = {
  snapshotDate: string
  storeCode: string
  videoId: string
  description: string
  viewCount: number
  likeCount: number
  commentCount: number
  shareCount: number
  coverImageUrl: string | null
  shareUrl: string
  createTime: string
}

export type SyncLog = {
  id: number
  storeCode: string
  syncType: string
  status: string
  message: string | null
  errorDetails: string | null
  startedAt: string
  completedAt: string | null
}

export type SyncStatus = {
  enabled: boolean
  activeJobs: unknown[]
  lastRun: string
  nextRun: string
  schedule: {
    tokenRefresh: string
    userSync: string
    videoSync: string
  }
}

export type AnalyticsOverview = {
  stores: {
    total: number
    connected: number
  }
  followers: {
    total: number
  }
  videos: {
    total: number
    totalViews: number
    totalLikes: number
    totalComments: number
    totalShares: number
  }
  snapshotDate: string
}

export type FollowersTrend = {
  date: string
  followers: number
  likes: number
  stores: number
}[]

export type VideoPerformance = {
  date: string
  views: number
  likes: number
  comments: number
  shares: number
  videos: number
}[]

export type TopStore = {
  storeCode: string
  storeName: string
  displayName: string
  avatarUrl: string | null
  followers: number
  profileLikes: number
  videoCount: number
  totalViews: number
  totalVideoLikes: number
  totalComments: number
  totalShares: number
  engagementScore: number
}

export type TopVideo = {
  storeCode: string
  videoId: string
  description: string
  coverImageUrl: string | null
  shareUrl: string
  createTime: string
  views: number
  likes: number
  comments: number
  shares: number
  storeName: string
}

export type SyncHealth = {
  last24Hours: {
    success: number
    failed: number
    skipped: number
    running: number
  }
  accountStatus: {
    needReconnect: number
    hasError: number
  }
}

export type AuditLog = {
  id: number
  timestamp: string
  requestId: string
  userId: number | null
  username: string | null
  action: string
  resource: string
  resourceId: string | null
  ipAddress: string | null
  userAgent: string | null
  method: string
  path: string
  success: boolean
  errorCode: string | null
  duration: number
  details: Record<string, unknown> | null
}

export type AccountStatus = "CONNECTED" | "DISCONNECTED" | "TOKEN_EXPIRED"

export type UserStatus = "active" | "inactive"

export type SyncJobType = "user" | "video" | "all" | "refresh_tokens"

export type SyncType = "all" | "user" | "video" | "refresh_tokens"

export type SortType = "followers" | "views" | "engagement" | "likes" | "comments" | "shares"

export type ExportFormat = "xlsx" | "csv"

export type SortBy = "followers" | "views" | "likes" | "comments" | "shares" | "engagement"

export type RoleName = "Admin" | "Ops" | "Store"

export type ActionType =
  | "CREATE"
  | "READ"
  | "UPDATE"
  | "DELETE"
  | "LOGIN"
  | "LOGOUT"
  | "EXPORT"
  | "IMPORT"
  | "SYNC"

export type QueryParams = {
  page?: number
  limit?: number
  search?: string
  sort?: string
  status?: string
  storeCode?: string
  roleName?: string
  isActive?: boolean
  startDate?: string
  endDate?: string
  days?: number
  sortType?: SortType
  sortBy?: SortBy
  format?: ExportFormat
}

export type LoginRequest = {
  username: string
  password: string
}

export type CreateStoreRequest = {
  store_code: string
  store_name: string
  pic_name: string
  pic_contact?: string
}

export type UpdateStoreRequest = {
  store_name?: string
  pic_name?: string
  pic_contact?: string
}

export type CreateUserRequest = {
  username: string
  password: string
  email?: string
  fullName?: string
  isActive?: boolean
}

export type UpdateUserRequest = {
  email?: string
  fullName?: string
  isActive?: boolean
  password?: string
}

export type AssignRoleRequest = {
  roleName: RoleName
  storeCode?: string
}

export type ChangePasswordRequest = {
  currentPassword: string
  newPassword: string
}

export type UpdateProfileRequest = {
  email?: string
  fullName?: string
}

export type SyncRunRequest = {
  store_code?: string
  job: SyncJobType
}

export type ExportParams = {
  format: ExportFormat
  startDate?: string
  endDate?: string
}

export type VideoDelta = {
  views: number
  likes: number
  comments: number
  shares: number
}

export type VideoWithDelta = VideoStats & {
  delta: VideoDelta
}
