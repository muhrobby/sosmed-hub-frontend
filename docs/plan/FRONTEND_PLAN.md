# SOSMED HUB Frontend - Development Plan

## Project Overview

| Item | Detail |
|------|--------|
| **Project** | TikTok Content Reporting Hub Frontend |
| **Tech Stack** | Next.js 16, TypeScript, Shadcn UI (new-york), TanStack Table, Recharts |
| **State Management** | Zustand (client state) + TanStack Query (server state) |
| **Authentication** | JWT via httpOnly cookies + Next.js Middleware |
| **API Base** | Configurable via `NEXT_PUBLIC_API_URL` |

---

## MVP Features

- [x] Login & Logout
- [x] Dashboard dengan analytics
- [x] CRUD Store Account
- [x] Connect Account (Copy OAuth Link TikTok)
- [x] List Store & TikTok Account (DataTable dengan pagination, filtering, sorting)
- [x] Store Detail dengan video list
- [x] Sync All Accounts
- [x] Export/Import Data
- [x] User Management (Admin only)

---

## Phase Breakdown

### Phase 1: Foundation & Authentication

**Priority:** 🔴 CRITICAL | **Estimated:** 2-3 days | **Status:** ✅ COMPLETE

#### Tasks

| ID | Task | API Endpoint | Files |
|----|------|--------------|-------|
| 1.1 | Project structure setup | - | folders, types |
| 1.2 | Environment variables | - | `.env.example` |
| 1.3 | TypeScript types dari API Spec | - | `types/api.ts` |
| 1.4 | API Client (axios + interceptors) | - | `lib/api.ts` |
| 1.5 | Zustand auth store | - | `stores/auth-store.ts` |
| 1.6 | TanStack Query provider | - | `providers/query-provider.tsx` |
| 1.7 | Login page & form | `POST /user-auth/login` | `app/(auth)/login/page.tsx` |
| 1.8 | Logout functionality | `POST /user-auth/logout` | hook/component |
| 1.9 | Auth middleware | `GET /user-auth/me` | `middleware.ts` |
| 1.10 | Token refresh logic | `POST /user-auth/refresh` | `lib/api.ts` |

#### API Endpoints Used

```
POST /user-auth/login
POST /user-auth/logout
POST /user-auth/refresh
GET  /user-auth/me
```

#### Acceptance Criteria

- [x] User dapat login dengan username/password
- [x] Token tersimpan di httpOnly cookie
- [x] Middleware redirect ke login jika belum authenticated
- [x] Auto refresh token sebelum expired
- [x] Logout menghapus semua tokens

---

### Phase 2: Layout & Dashboard

**Priority:** HIGH | **Estimated:** 2-3 days | **Status:** ✅ COMPLETE

📄 **[Phase 2 Review Document](../review/PHASE_2_REVIEW.md)**

#### Tasks

| ID | Task | API Endpoint | Files |
|----|------|--------------|-------|
| 2.1 | Dashboard layout | - | `app/(dashboard)/layout.tsx` | ✅ COMPLETE |
| 2.2 | App Sidebar (role-based) | `GET /user-auth/me` | `components/app-sidebar.tsx` | ✅ COMPLETE |
| 2.3 | Overview stats cards | `GET /admin/analytics/overview` | `components/dashboard/stats-cards.tsx` | ✅ COMPLETE |
| 2.4 | Followers trend chart | `GET /admin/analytics/followers-trend` | `components/dashboard/followers-chart.tsx` | ✅ COMPLETE |
| 2.5 | Video performance chart | `GET /admin/analytics/video-performance` | `components/dashboard/video-chart.tsx` | ✅ COMPLETE |
| 2.6 | Top stores table | `GET /admin/analytics/top-stores` | `components/dashboard/top-stores.tsx` | ✅ COMPLETE |
| 2.7 | Top videos display | `GET /admin/analytics/top-videos` | `components/dashboard/top-videos.tsx` | ✅ COMPLETE |
| 2.8 | Sync health status | `GET /admin/analytics/sync-health` | `components/dashboard/sync-health.tsx` | ✅ COMPLETE |

#### API Endpoints Used

```
GET /admin/analytics/overview
GET /admin/analytics/followers-trend?days=30
GET /admin/analytics/video-performance?days=30
GET /admin/analytics/top-stores?sort=followers&limit=10
GET /admin/analytics/top-videos?sort=views&limit=10
GET /admin/analytics/sync-health
```

#### Stats Cards Data Mapping

| Card | API Field | Format |
|------|-----------|--------|
| Total Stores | `stores.total` | Number |
| Connected Stores | `stores.connected` | Number |
| Total Followers | `followers.total` | Number (formatted) |
| Total Videos | `videos.total` | Number |
| Total Views | `videos.totalViews` | Number (formatted) |
| Total Likes | `videos.totalLikes` | Number (formatted) |

#### Acceptance Criteria

- [x] Dashboard menampilkan overview statistics
- [x] Charts interaktif dengan Recharts
- [x] Data auto-refresh dengan React Query
- [x] Sidebar navigation sesuai user role

---

### Phase 3: Store Management

**Priority:** HIGH | **Estimated:** 3-4 days

#### Tasks

| ID | Task | API Endpoint | Files |
|----|------|--------------|-------|
| 3.1 | Stores list page | `GET /admin/tiktok-accounts` | `app/(dashboard)/stores/page.tsx` |
| 3.2 | Store DataTable | - | `components/stores/store-data-table.tsx` |
| 3.3 | Store columns definition | - | `components/stores/columns.tsx` |
| 3.4 | Create store dialog | `POST /admin/stores` | `components/stores/create-store-dialog.tsx` |
| 3.5 | Edit store dialog | `PUT /admin/stores/{code}` | `components/stores/edit-store-dialog.tsx` |
| 3.6 | Copy OAuth link button | `GET /auth/url` | `components/stores/copy-oauth-button.tsx` |
| 3.7 | Sync all button | `POST /admin/sync/run` | `components/stores/sync-button.tsx` |
| 3.8 | Status badge component | - | `components/stores/status-badge.tsx` |

#### API Endpoints Used

```
GET  /admin/tiktok-accounts?search=&status=&page=1&limit=20
GET  /admin/stores
POST /admin/stores
GET  /admin/stores/{store_code}
GET  /auth/url?store_code=XXX
POST /admin/sync/run
```

#### DataTable Columns

| Column | API Field | Type | Sortable | Filterable |
|--------|-----------|------|----------|------------|
| Avatar | `avatarUrl` | Image | No | No |
| Store Code | `storeCode` | Text | Yes | Yes (search) |
| Username TikTok | `displayName` | Text | Yes | Yes (search) |
| Followers | `followers` | Number | Yes | No |
| Following | (from user-stats) | Number | No | No |
| Likes | `profileLikes` | Number | Yes | No |
| Total Konten | `videoCount` | Number | Yes | No |
| Status | `status` | Badge | No | Yes (filter) |
| Actions | - | Buttons | No | No |

#### Actions Column

- **View Detail** - Navigate to `/stores/{storeCode}`
- **Copy OAuth Link** - Copy TikTok OAuth URL to clipboard

#### Create Store Form Fields

| Field | API Field | Type | Validation |
|-------|-----------|------|------------|
| Store Code | `store_code` | Input | Required, 1-50 chars, alphanumeric |
| Store Name | `store_name` | Input | Required, 1-255 chars |
| PIC Name | `pic_name` | Input | Required, 1-255 chars |
| PIC Contact | `pic_contact` | Input | Optional |

#### Acceptance Criteria

- [ ] DataTable dengan pagination (server-side)
- [ ] Filter by status (CONNECTED, DISCONNECTED, TOKEN_EXPIRED)
- [ ] Search by store code, name, display name
- [ ] Sorting by followers, likes, video count
- [ ] Create new store dengan form validation
- [ ] Edit existing store
- [ ] Copy OAuth link ke clipboard (toast notification)
- [ ] Sync all button trigger sync untuk semua akun

---

### Phase 4: Store Detail

**Priority:** MEDIUM | **Estimated:** 2-3 days

#### Tasks

| ID | Task | API Endpoint | Files |
|----|------|--------------|-------|
| 4.1 | Store detail page | `GET /admin/stores/{code}` | `app/(dashboard)/stores/[code]/page.tsx` |
| 4.2 | TikTok profile card | `GET /admin/stores/{code}/user-stats` | `components/stores/tiktok-profile.tsx` |
| 4.3 | Store trend chart | `GET /admin/stores/{code}/user-stats?days=30` | `components/stores/store-trend-chart.tsx` |
| 4.4 | Video DataTable | `GET /admin/stores/{code}/video-stats` | `components/stores/video-data-table.tsx` |
| 4.5 | Video columns definition | - | `components/stores/video-columns.tsx` |
| 4.6 | Delta calculation util | - | `lib/utils.ts` |
| 4.7 | Sync single store | `POST /admin/sync/run` | - |

#### API Endpoints Used

```
GET /admin/stores/{store_code}
GET /admin/stores/{store_code}/user-stats?days=30
GET /admin/stores/{store_code}/video-stats?days=30
GET /admin/stores/{store_code}/accounts
POST /admin/sync/run (with store_code)
```

#### TikTok Profile Card

| Field | API Field | Display |
|-------|-----------|---------|
| Avatar | `avatarUrl` | Image (round) |
| Display Name | `displayName` | Text |
| Followers | `followerCount` | Number (formatted) |
| Following | `followingCount` | Number (formatted) |
| Likes | `likesCount` | Number (formatted) |
| Videos | `videoCount` | Number |
| Status | `accountStatus` | Badge |
| Last Sync | `lastSyncAt` | DateTime |

#### Video DataTable Columns

| Column | API Field | Type | Notes |
|--------|-----------|------|-------|
| Thumbnail | `coverImageUrl` | Image | Click to open video |
| Description | `description` | Text | Truncated |
| Views | `viewCount` | Number | + delta badge |
| Likes | `likeCount` | Number | + delta badge |
| Comments | `commentCount` | Number | + delta badge |
| Shares | `shareCount` | Number | + delta badge |
| Posted | `createTime` | DateTime | Relative time |
| Link | `shareUrl` | Button | Open TikTok |

#### Delta Calculation Logic

```typescript
// Get latest 2 snapshots for each video
// Delta = current.viewCount - previous.viewCount
// Show as: +1,234 (green) or -567 (red) or 0 (gray)
```

#### Trend Chart Data

- X-axis: Date (last 30 days)
- Y-axis: Count
- Lines: Followers, Likes (dual axis)

#### Acceptance Criteria

- [ ] Profile card menampilkan info TikTok
- [ ] Trend chart dengan data 30 hari
- [ ] Video list dengan pagination
- [ ] Delta ditampilkan untuk views, likes, comments, shares
- [ ] Click thumbnail membuka link video
- [ ] Sync button untuk store ini saja

---

### Phase 5: Export/Import

**Priority:** MEDIUM | **Estimated:** 1-2 days

#### Tasks

| ID | Task | API Endpoint | Files |
|----|------|--------------|-------|
| 5.1 | Export dropdown component | - | `components/export/export-dropdown.tsx` |
| 5.2 | Export stores | `GET /admin/export/stores?format=xlsx` | - |
| 5.3 | Export user stats | `GET /admin/export/user-stats?format=xlsx` | - |
| 5.4 | Export video stats | `GET /admin/export/video-stats?format=xlsx` | - |
| 5.5 | Download template | `GET /admin/export/template/stores` | - |
| 5.6 | Import dialog | - | `components/import/import-dialog.tsx` |
| 5.7 | Import validation | `POST /admin/import/stores/validate` | - |
| 5.8 | Import execution | `POST /admin/import/stores` | - |

#### API Endpoints Used

```
GET  /admin/export/stores?format=xlsx|csv
GET  /admin/export/user-stats?format=xlsx|csv&start_date=&end_date=
GET  /admin/export/video-stats?format=xlsx|csv&start_date=&end_date=
GET  /admin/export/template/stores
POST /admin/import/stores/validate (multipart/form-data)
POST /admin/import/stores (multipart/form-data)
```

#### Export Options

| Export Type | Formats | Date Filter |
|-------------|---------|-------------|
| Stores | xlsx, csv | No |
| User Stats | xlsx, csv | Yes |
| Video Stats | xlsx, csv | Yes |

#### Import Flow

1. Download template
2. Fill data
3. Upload file
4. Validate - Show errors/warnings
5. Confirm import
6. Show results

#### Acceptance Criteria

- [ ] Export ke Excel dan CSV
- [ ] Date range filter untuk stats export
- [ ] Download import template
- [ ] Validate before import
- [ ] Show import results (success/error count)

---

### Phase 6: User Management

**Priority:** LOW | **Estimated:** 2-3 days

**Note:** Admin only feature

#### Tasks

| ID | Task | API Endpoint | Files |
|----|------|--------------|-------|
| 6.1 | Users list page | `GET /admin/users` | `app/(dashboard)/users/page.tsx` |
| 6.2 | User DataTable | - | `components/users/user-data-table.tsx` |
| 6.3 | User columns | - | `components/users/columns.tsx` |
| 6.4 | Create user dialog | `POST /admin/users` | `components/users/create-user-dialog.tsx` |
| 6.5 | Edit user dialog | `PUT /admin/users/{id}` | `components/users/edit-user-dialog.tsx` |
| 6.6 | Delete user confirm | `DELETE /admin/users/{id}` | - |
| 6.7 | Assign role dialog | `POST /admin/users/{id}/roles` | `components/users/assign-role-dialog.tsx` |
| 6.8 | Remove role | `DELETE /admin/users/{id}/roles/{roleName}` | - |

#### API Endpoints Used

```
GET    /admin/users?page=1&limit=20&search=&roleName=&isActive=
GET    /admin/users/{id}
POST   /admin/users
PUT    /admin/users/{id}
DELETE /admin/users/{id}
GET    /admin/users/roles
POST   /admin/users/{id}/roles
DELETE /admin/users/{id}/roles/{roleName}?storeCode=
```

#### User DataTable Columns

| Column | API Field | Type |
|--------|-----------|------|
| Username | `username` | Text |
| Email | `email` | Text |
| Full Name | `fullName` | Text |
| Roles | `roles` | Badges |
| Status | `isActive` | Badge |
| Last Login | `lastLoginAt` | DateTime |
| Actions | - | Buttons |

#### Roles

| Role | Description | Store Required |
|------|-------------|----------------|
| Admin | Full access | No |
| Ops | Operations | No |
| Store | Limited access | Yes (storeCode) |

#### Create User Form

| Field | Type | Validation |
|-------|------|------------|
| Username | Input | Required, 3-50 chars, alphanumeric |
| Password | Input | Required, 8-128 chars |
| Email | Input | Optional, valid email |
| Full Name | Input | Optional, max 100 chars |
| Active | Switch | Default: true |

#### Acceptance Criteria

- [ ] List users dengan pagination
- [ ] Filter by role, active status
- [ ] Search by username, email, full name
- [ ] Create new user
- [ ] Edit user (including password reset)
- [ ] Delete user (with confirmation)
- [ ] Assign/remove roles
- [ ] Cannot delete own account
- [ ] Cannot remove own Admin role

---

## Folder Structure

```
sosmed-hub-frontend/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── page.tsx                    # Dashboard
│   │   ├── stores/
│   │   │   ├── page.tsx                # Store list
│   │   │   └── [code]/
│   │   │       └── page.tsx            # Store detail
│   │   └── users/
│   │       └── page.tsx                # User management (Admin)
│   ├── layout.tsx
│   └── page.tsx                        # Redirect
├── components/
│   ├── ui/                             # Shadcn components
│   ├── dashboard/
│   │   ├── stats-cards.tsx
│   │   ├── followers-chart.tsx
│   │   ├── video-chart.tsx
│   │   ├── top-stores.tsx
│   │   ├── top-videos.tsx
│   │   └── sync-health.tsx
│   ├── stores/
│   │   ├── store-data-table.tsx
│   │   ├── columns.tsx
│   │   ├── create-store-dialog.tsx
│   │   ├── edit-store-dialog.tsx
│   │   ├── copy-oauth-button.tsx
│   │   ├── sync-button.tsx
│   │   ├── status-badge.tsx
│   │   ├── tiktok-profile.tsx
│   │   ├── store-trend-chart.tsx
│   │   ├── video-data-table.tsx
│   │   └── video-columns.tsx
│   ├── users/
│   │   ├── user-data-table.tsx
│   │   ├── columns.tsx
│   │   ├── create-user-dialog.tsx
│   │   ├── edit-user-dialog.tsx
│   │   └── assign-role-dialog.tsx
│   ├── export/
│   │   └── export-dropdown.tsx
│   ├── import/
│   │   └── import-dialog.tsx
│   ├── app-sidebar.tsx
│   ├── site-header.tsx
│   └── nav-user.tsx
├── lib/
│   ├── api.ts                          # Axios client + interceptors
│   ├── utils.ts                        # Utility functions
│   └── constants.ts                    # App constants
├── stores/
│   ├── auth-store.ts                   # Zustand auth store
│   └── ui-store.ts                     # Zustand UI store
├── hooks/
│   ├── use-auth.ts                     # Auth hooks (React Query)
│   ├── use-stores.ts                   # Store hooks (React Query)
│   ├── use-users.ts                    # User hooks (React Query)
│   ├── use-analytics.ts                # Analytics hooks (React Query)
│   └── use-mobile.ts                   # Existing
├── types/
│   ├── api.ts                          # API types
│   └── index.ts                        # Re-exports
├── providers/
│   └── query-provider.tsx              # TanStack Query provider
├── middleware.ts                       # Auth middleware
├── .env.example
└── docs/
    └── plan/
        └── FRONTEND_PLAN.md
```

---

## Dependencies to Install

```bash
# State Management
pnpm add zustand @tanstack/react-query

# API Client
pnpm add axios

# Form Handling (if not already installed)
pnpm add react-hook-form @hookform/resolvers

# Additional Shadcn components (if needed)
pnpm dlx shadcn@latest add dialog form alert-dialog progress spinner
```

---

## Checklist Summary

### Phase 1: Foundation & Authentication

- [x] 1.1 Project structure
- [x] 1.2 Environment variables
- [x] 1.3 TypeScript types
- [x] 1.4 API Client
- [x] 1.5 Auth store (Zustand)
- [x] 1.6 Query provider
- [x] 1.7 Login page
- [x] 1.8 Logout
- [x] 1.9 Auth middleware
- [ ] 1.10 Token refresh

### Phase 2: Dashboard

- [x] 2.1 Dashboard layout
- [x] 2.2 Sidebar navigation
- [x] 2.3 Stats cards
- [x] 2.4 Followers chart
- [x] 2.5 Video chart
- [x] 2.6 Top stores
- [x] 2.7 Top videos
- [x] 2.8 Sync health

### Phase 3: Store Management

- [ ] 3.1 Stores list page
- [ ] 3.2 Store DataTable
- [ ] 3.3 Store columns
- [ ] 3.4 Create store
- [ ] 3.5 Edit store
- [ ] 3.6 Copy OAuth link
- [ ] 3.7 Sync all
- [ ] 3.8 Status badge

### Phase 4: Store Detail

- [ ] 4.1 Store detail page
- [ ] 4.2 TikTok profile card
- [ ] 4.3 Trend chart
- [ ] 4.4 Video DataTable
- [ ] 4.5 Video columns
- [ ] 4.6 Delta calculation
- [ ] 4.7 Sync single store

### Phase 5: Export/Import

- [ ] 5.1 Export dropdown
- [ ] 5.2-5.4 Export functions
- [ ] 5.5 Download template
- [ ] 5.6 Import dialog
- [ ] 5.7 Validate import
- [ ] 5.8 Execute import

### Phase 6: User Management

- [ ] 6.1 Users list page
- [ ] 6.2 User DataTable
- [ ] 6.3 User columns
- [ ] 6.4 Create user
- [ ] 6.5 Edit user
- [ ] 6.6 Delete user
- [ ] 6.7 Assign role
- [ ] 6.8 Remove role

---

## Notes

1. **API Consistency**: Semua implementasi mengikuti API_SPEC.md - tidak ada fitur yang melebihkan dari spesifikasi
2. **Shadcn Components**: Menggunakan registry @shadcn untuk semua UI components
3. **Error Handling**: Menggunakan error codes dari API Spec untuk user-friendly messages
4. **Role-based Access**: Sidebar dan halaman disesuaikan dengan user permissions
5. **Responsive**: Semua halaman responsive untuk desktop dan mobile

---

*Created: 2025*
