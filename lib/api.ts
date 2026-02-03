import axios from "axios"
import type { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios"

import type {
  ApiResponse,
  ApiPaginatedResponse,
  ApiSyncResponse,
  ApiImportResponse,
  ApiImportValidateResponse,
  ApiUser,
  ApiMe,
  ApiRolesResponse,
  ApiRoleAssignResponse,
  ApiDeleteResponse,
  ApiLogoutResponse,
  ApiRefreshResponse,
  ApiChangePasswordResponse,
  ApiUpdateProfileResponse,
  ApiAuthUrlResponse,
  LoginRequest,
  CreateStoreRequest,
  UpdateStoreRequest,
  CreateUserRequest,
  UpdateUserRequest,
  AssignRoleRequest,
  ChangePasswordRequest,
  UpdateProfileRequest,
  SyncRunRequest,
  ExportFormat,
  AnalyticsOverview,
  TikTokAccountWithMetrics,
  FollowersTrend,
  VideoPerformance,
  TopStore,
  TopVideo,
  SyncHealth,
  Store,
  StoreDetail,
  TikTokAccount,
  UserStats,
  VideoStats,
  SyncLog,
} from "@/types"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"

const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Essential for sending/receiving cookies
})

apiClient.interceptors.request.use(
  (config) => {
    return config
  },
  (error: AxiosError) => {
    return Promise.reject(error)
  }
)

// Global lock to prevent multiple simultaneous refresh attempts
let isRefreshing = false
let failedQueue: Array<{
  resolve: (value?: unknown) => void
  reject: (reason?: unknown) => void
}> = []

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & {
      _retry?: boolean
      _skipQueue?: boolean
    }

    // Skip refresh for login and refresh endpoints
    if (
      originalRequest?.url === "/user-auth/login" ||
      originalRequest?.url === "/user-auth/refresh"
    ) {
      return Promise.reject(error)
    }

    // Handle 401 - try to refresh token
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      // If already refreshing, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then(() => apiClient(originalRequest))
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const response = await apiClient.post<ApiRefreshResponse>("/user-auth/refresh")
        if (response.data.success) {
          processQueue(null, "refreshed")
          return apiClient(originalRequest)
        }
        // Refresh failed - not success response
        throw new Error("Refresh failed")
      } catch (refreshError) {
        processQueue(refreshError, null)
        // Don't redirect here - let the auth provider handle it
        // Just reject with a clear error
        return Promise.reject(new Error("Session expired. Please log in again."))
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

function handleResponse<T>(response: AxiosResponse<ApiResponse<T>>): T {
  if (response.data.success) {
    return response.data.data
  }
  throw new Error(response.data.message ?? "An error occurred")
}

function handlePaginatedResponse<T>(
  response: AxiosResponse<ApiPaginatedResponse<T>>
): { data: T[]; pagination: ApiPaginatedResponse<T>["pagination"] } {
  if (response.data.success) {
    return {
      data: response.data.data,
      pagination: response.data.pagination,
    }
  }
  throw new Error("An error occurred")
}

// Error code to user-friendly message mapping
// This prevents exposing sensitive internal error details to users
const ERROR_MESSAGES: Record<string, string> = {
  // Authentication errors
  INVALID_CREDENTIALS: "Invalid username or password",
  TOKEN_EXPIRED: "Your session has expired. Please log in again",
  TOKEN_INVALID: "Authentication failed. Please log in again",
  UNAUTHORIZED: "You are not authorized to perform this action",
  FORBIDDEN: "Access denied",
  SESSION_EXPIRED: "Your session has expired. Please log in again",
  USER_INACTIVE: "Your account has been deactivated. Please contact an administrator.",
  
  // Validation errors
  VALIDATION_ERROR: "Please check your input and try again",
  INVALID_INPUT: "Invalid input provided",
  MISSING_REQUIRED_FIELD: "Please fill in all required fields",
  
  // Resource errors
  NOT_FOUND: "The requested resource was not found",
  ALREADY_EXISTS: "This record already exists",
  DUPLICATE_ENTRY: "A record with this information already exists",
  
  // Server errors
  INTERNAL_ERROR: "An unexpected error occurred. Please try again later",
  SERVICE_UNAVAILABLE: "Service temporarily unavailable. Please try again later",
  DATABASE_ERROR: "An error occurred while processing your request",
  
  // Network errors
  NETWORK_ERROR: "Unable to connect to the server. Please check your connection",
  TIMEOUT: "Request timed out. Please try again",
  
  // Rate limiting
  RATE_LIMITED: "Too many requests. Please wait a moment and try again",
}

// HTTP status code to user-friendly message mapping
const HTTP_STATUS_MESSAGES: Record<number, string> = {
  400: "Invalid request. Please check your input",
  401: "Please log in to continue",
  403: "You don't have permission to perform this action",
  404: "The requested resource was not found",
  409: "A conflict occurred. The record may already exist",
  422: "Please check your input and try again",
  429: "Too many requests. Please wait a moment and try again",
  500: "An unexpected error occurred. Please try again later",
  502: "Service temporarily unavailable. Please try again later",
  503: "Service temporarily unavailable. Please try again later",
  504: "Request timed out. Please try again",
}

// List of error messages that are safe to show to users
// (they don't expose internal implementation details)
const SAFE_ERROR_PATTERNS = [
  /^invalid (username|password|credentials)/i,
  /^user(name)? (not found|already exists)/i,
  /^email (not found|already exists|is required)/i,
  /^password (is required|must be|too short|too weak)/i,
  /^store (not found|already exists|code is required)/i,
  /^(field|input) .+ is (required|invalid)/i,
  /^please (provide|enter|fill)/i,
  /^(invalid|missing) .+ (field|parameter)/i,
  /^you (are not|don't have|cannot)/i,
  /^access denied/i,
  /^session (expired|invalid)/i,
  /^token (expired|invalid)/i,
  /^your account has been deactivated/i,
  /^account (has been |is )?deactivated/i,
  /^invalid username or password/i,
]

function isSafeErrorMessage(message: string): boolean {
  return SAFE_ERROR_PATTERNS.some(pattern => pattern.test(message))
}

function sanitizeErrorMessage(
  errorCode: string | undefined,
  rawMessage: string | undefined,
  httpStatus: number | undefined
): string {
  // First, check if we have a mapped error code
  if (errorCode && ERROR_MESSAGES[errorCode]) {
    return ERROR_MESSAGES[errorCode]
  }
  
  // Check if the raw message is safe to display
  if (rawMessage && isSafeErrorMessage(rawMessage)) {
    // Capitalize first letter and ensure proper formatting
    return rawMessage.charAt(0).toUpperCase() + rawMessage.slice(1)
  }
  
  // Fall back to HTTP status message
  if (httpStatus && HTTP_STATUS_MESSAGES[httpStatus]) {
    return HTTP_STATUS_MESSAGES[httpStatus]
  }
  
  // Default generic message
  return "An unexpected error occurred. Please try again"
}

function handleError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    const apiError = error as AxiosError<{
      error?: { code: string; message: string }
      message?: string
      code?: string
    }>

    const errorCode = apiError.response?.data?.error?.code ?? apiError.response?.data?.code
    const rawMessage = apiError.response?.data?.error?.message ?? apiError.response?.data?.message
    const httpStatus = apiError.response?.status

    // Handle network errors
    if (apiError.code === "ECONNABORTED") {
      return new Error(ERROR_MESSAGES.TIMEOUT)
    }
    if (apiError.code === "ERR_NETWORK" || !apiError.response) {
      return new Error(ERROR_MESSAGES.NETWORK_ERROR)
    }

    // For rate limiting (429), include the retry-after header if available
    if (httpStatus === 429) {
      const retryAfter = apiError.response?.headers?.['retry-after']
      if (retryAfter) {
        // Include the retry-after value in the error message for parsing
        return new Error(`Too many requests. Please wait ${retryAfter} seconds and try again`)
      }
    }

    const sanitizedMessage = sanitizeErrorMessage(errorCode, rawMessage, httpStatus)
    return new Error(sanitizedMessage)
  }

  if (error instanceof Error) {
    // For non-Axios errors, check if the message is safe
    if (isSafeErrorMessage(error.message)) {
      return error
    }
    // Return generic message for potentially unsafe error messages
    return new Error("An unexpected error occurred. Please try again")
  }

  return new Error("An unexpected error occurred. Please try again")
}

export async function get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
  try {
    const response = await apiClient.get<ApiResponse<T>>(url, config)
    return handleResponse<T>(response)
  } catch (error) {
    throw handleError(error)
  }
}

export async function getPaginated<T = unknown>(
  url: string,
  config?: AxiosRequestConfig
): Promise<{ data: T[]; pagination: ApiPaginatedResponse<T>["pagination"] }> {
  try {
    const response = await apiClient.get<ApiPaginatedResponse<T>>(url, config)
    return handlePaginatedResponse<T>(response)
  } catch (error) {
    throw handleError(error)
  }
}

export async function post<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  try {
    const response = await apiClient.post<ApiResponse<T>>(url, data, config)
    return handleResponse<T>(response)
  } catch (error) {
    throw handleError(error)
  }
}

export async function put<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  try {
    const response = await apiClient.put<ApiResponse<T>>(url, data, config)
    return handleResponse<T>(response)
  } catch (error) {
    throw handleError(error)
  }
}

export async function patch<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  try {
    const response = await apiClient.patch<ApiResponse<T>>(url, data, config)
    return handleResponse<T>(response)
  } catch (error) {
    throw handleError(error)
  }
}

export async function del<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
  try {
    const response = await apiClient.delete<ApiResponse<T>>(url, config)
    return handleResponse<T>(response)
  } catch (error) {
    throw handleError(error)
  }
}

export function buildUrl(path: string, params: Record<string, unknown>): string {
  const url = new URL(path, API_URL)
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.append(key, String(value))
    }
  })
  return `${url.pathname}${url.search}`
}

export function downloadFile(url: string, filename: string): void {
  const link = document.createElement("a")
  link.href = `${API_URL}${url}`
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export const api = {
  auth: {
    login: async (data: LoginRequest) => {
      try {
        const response = await apiClient.post<{
          success: boolean
          data: ApiUser
          message?: string
          error?: { code: string; message: string }
        }>("/user-auth/login", data)
        if (response.data.success) {
          return response.data.data
        }
        // Include the actual error message from the response
        const errorMessage = response.data.message ?? response.data.error?.message ?? "Login failed"
        throw new Error(errorMessage)
      } catch (error) {
        throw handleError(error)
      }
    },
    logout: () => post<ApiLogoutResponse>("/user-auth/logout"),
    refresh: () => post<ApiRefreshResponse>("/user-auth/refresh"),
    me: () => get<ApiMe["data"]>("/user-auth/me"),
    changePassword: (data: ChangePasswordRequest) =>
      post<ApiChangePasswordResponse>("/user-auth/password", data),
    updateProfile: (data: UpdateProfileRequest) =>
      put<ApiUpdateProfileResponse>("/user-auth/profile", data),
    getAuthUrl: async (storeCode: string): Promise<ApiAuthUrlResponse> => {
      try {
        const response = await apiClient.get<ApiAuthUrlResponse>("/auth/url", {
          params: { store_code: storeCode }
        })
        // This endpoint returns data directly, not wrapped in ApiResponse format
        if (response.data.success) {
          return response.data
        }
        throw new Error("Failed to get auth URL")
      } catch (error) {
        throw handleError(error)
      }
    },
  },
  stores: {
    list: () => get<Store[]>("/admin/stores"),
    get: (storeCode: string) => get<StoreDetail>(`/admin/stores/${storeCode}`),
    create: (data: CreateStoreRequest) => post<Store>("/admin/stores", data),
    update: (storeCode: string, data: UpdateStoreRequest) =>
      put<Store>(`/admin/stores/${storeCode}`, data),
    listTikTokAccounts: (params: { page?: number; limit?: number; search?: string; status?: string }) =>
      getPaginated<TikTokAccountWithMetrics>("/admin/tiktok-accounts", { params }),
    getAccounts: (storeCode: string) => get<TikTokAccount[]>(`/admin/stores/${storeCode}/accounts`),
    getUserStats: (storeCode: string, days: number = 30) =>
      get<UserStats[]>(`/admin/stores/${storeCode}/user-stats`, { params: { days } }),
    getVideoStats: (storeCode: string, days: number = 30) =>
      get<VideoStats[]>(`/admin/stores/${storeCode}/video-stats`, { params: { days } }),
    getSyncLogs: (storeCode: string, limit: number = 50) =>
      get<SyncLog[]>(`/admin/stores/${storeCode}/sync-logs`, { params: { limit } }),
  },
  analytics: {
    overview: (storeCode?: string) =>
      get<AnalyticsOverview>("/admin/analytics/overview", { params: storeCode ? { storeCode } : {} }),
    followersTrend: (days: number = 30, storeCode?: string) =>
      get<FollowersTrend>("/admin/analytics/followers-trend", { params: { days, storeCode } }),
    videoPerformance: (days: number = 30, storeCode?: string) =>
      get<VideoPerformance>("/admin/analytics/video-performance", { params: { days, storeCode } }),
    topStores: (sort: string = "followers", limit: number = 10, storeCode?: string) =>
      get<TopStore[]>("/admin/analytics/top-stores", { params: { sort, limit, storeCode } }),
    topVideos: (sort: string = "views", limit: number = 10, storeCode?: string) =>
      get<TopVideo[]>("/admin/analytics/top-videos", { params: { sort, limit, storeCode } }),
    syncHealth: (storeCode?: string) =>
      get<SyncHealth>("/admin/analytics/sync-health", { params: storeCode ? { storeCode } : {} }),
  },
  sync: {
    run: (data: SyncRunRequest) => post<ApiSyncResponse>("/admin/sync/run", data),
    status: () => get("/admin/sync/status"),
    logs: (params: { storeCode?: string; limit?: number } = {}) =>
      get("/admin/sync/logs", { params }),
  },
  users: {
    list: (params: { page?: number; limit?: number; search?: string; roleName?: string; isActive?: boolean }) =>
      getPaginated("/admin/users", { params }),
    get: (id: number) => get(`/admin/users/${id}`),
    create: (data: CreateUserRequest) => post("/admin/users", data),
    update: (id: number, data: UpdateUserRequest) => put(`/admin/users/${id}`, data),
    delete: (id: number) => del<ApiDeleteResponse>(`/admin/users/${id}`),
    getRoles: () => get<ApiRolesResponse>("/admin/users/roles"),
    assignRole: (id: number, data: AssignRoleRequest) =>
      post<ApiRoleAssignResponse>(`/admin/users/${id}/roles`, data),
    removeRole: (id: number, roleName: string, storeCode?: string) =>
      del<ApiRoleAssignResponse>(`/admin/users/${id}/roles/${roleName}`, {
        params: storeCode ? { storeCode } : {},
      }),
  },
  export: {
    stores: (format: ExportFormat = "xlsx") =>
      downloadFile(`/admin/export/stores?format=${format}`, `stores.${format}`),
    userStats: (format: ExportFormat = "xlsx", startDate?: string, endDate?: string) => {
      const params = new URLSearchParams({ format })
      if (startDate) params.append("start_date", startDate)
      if (endDate) params.append("end_date", endDate)
      downloadFile(`/admin/export/user-stats?${params.toString()}`, `user-stats.${format}`)
    },
    videoStats: (format: ExportFormat = "xlsx", startDate?: string, endDate?: string) => {
      const params = new URLSearchParams({ format })
      if (startDate) params.append("start_date", startDate)
      if (endDate) params.append("end_date", endDate)
      downloadFile(`/admin/export/video-stats?${params.toString()}`, `video-stats.${format}`)
    },
    syncLogs: (format: ExportFormat = "xlsx") =>
      downloadFile(`/admin/export/sync-logs?format=${format}`, `sync-logs.${format}`),
    template: () => downloadFile("/admin/export/template/stores", "stores-template.xlsx"),
  },
  import: {
    validate: (file: File) => {
      const formData = new FormData()
      formData.append("file", file)
      return post<ApiImportValidateResponse>("/admin/import/stores/validate", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    },
    execute: (file: File, options: { skipExisting?: boolean; updateExisting?: boolean } = {}) => {
      const formData = new FormData()
      formData.append("file", file)
      if (options.skipExisting !== undefined) {
        formData.append("skip_existing", String(options.skipExisting))
      }
      if (options.updateExisting !== undefined) {
        formData.append("update_existing", String(options.updateExisting))
      }
      return post<ApiImportResponse>("/admin/import/stores", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    },
  },
  auditLogs: {
    list: (params: {
      page?: number
      limit?: number
      userId?: number
      username?: string
      action?: string
      resource?: string
      resourceId?: string
      success?: boolean
      startDate?: string
      endDate?: string
      search?: string
    }) => getPaginated("/admin/audit-logs", { params }),
    summary: (hours: number = 24) => get("/admin/audit-logs/summary", { params: { hours } }),
    resources: () => get("/admin/audit-logs/resources"),
    get: (id: number) => get(`/admin/audit-logs/${id}`),
    getByUser: (userId: number, params: { page?: number; limit?: number } = {}) =>
      getPaginated(`/admin/audit-logs/user/${userId}`, { params }),
  },
}

export default apiClient
