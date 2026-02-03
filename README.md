# SOSMED HUB Frontend

> TikTok Content Reporting Hub - Internal platform for managing and analyzing TikTok store content performance

## Overview

SOSMED HUB is a comprehensive frontend application for managing TikTok store accounts, monitoring content performance, and analyzing social media metrics. Built with Next.js 16, TypeScript, and Tailwind CSS, it provides dashboard analytics, store management, user administration, and audit logging capabilities.

## Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | Next.js 16.1.6 (App Router) |
| **Language** | TypeScript 5+ |
| **Styling** | Tailwind CSS v4 with @theme inline |
| **UI Components** | shadcn/ui (Radix UI primitives) |
| **State Management** | Zustand (auth), TanStack Query (server state) |
| **HTTP Client** | Axios with interceptors |
| **Charts** | Recharts |
| **Forms** | React Hook Form + Zod validation |
| **Package Manager** | pnpm |

## Features

### Dashboard
- Overview analytics with key metrics (stores, followers, videos, views, likes)
- Followers trend chart
- Video performance chart
- Top stores by followers
- Top videos by views
- Sync health status monitoring

### Store Management
- List and manage TikTok store accounts
- View account details and metrics
- Sync individual or all stores
- Export OAuth links for easy connection
- Create new stores via form or bulk import

### User Management
- Role-based access control (Admin, Ops, Store)
- User CRUD operations
- Role assignment with store-specific permissions
- User activity filtering and search

### Data Export
- Export stores, user stats, video stats, and sync logs
- Multiple formats: Excel (XLSX) and CSV
- Configurable date range filters

### Audit Logging
- Track all user actions
- View detailed activity history
- Filter by user, action, resource, date range
- Resource and summary views

## Project Structure

```
sosmed-hub-frontend/
├── app/                          # Next.js App Router pages
│   ├── (dashboard)/              # Dashboard route group (shared layout)
│   │   ├── dashboard/            # Dashboard page
│   │   ├── stores/               # Store management pages
│   │   ├── users/                # User management page
│   │   ├── export/               # Data export page
│   │   └── layout.tsx            # Dashboard layout with sidebar
│   ├── login/                    # Authentication pages
│   ├── layout.tsx                # Root layout with providers
│   └── globals.css               # Global styles with Tailwind @theme
├── components/                   # React components
│   ├── ui/                       # shadcn/ui components (auto-generated)
│   ├── dashboard/                # Dashboard-specific components
│   ├── stores/                   # Store management components
│   ├── users/                    # User management components
│   ├── export/                   # Export components
│   └── *.tsx                     # Feature components
├── lib/                          # Utility functions and API client
│   ├── api.ts                    # Axios-based API client
│   ├── utils.ts                  # Helper utilities
│   └── logger.ts                 # Logging utilities
├── stores/                       # Zustand state stores
│   └── auth-store.ts             # Authentication state
├── hooks/                        # Custom React hooks
│   ├── use-auth.ts               # Authentication hook
│   ├── use-mobile.ts             # Mobile detection hook
│   └── use-session-timeout.ts    # Session timeout hook
├── types/                        # TypeScript type definitions
│   ├── api.ts                    # API request/response types
│   └── index.ts                  # Export barrel
├── providers/                    # React context providers
│   ├── query-provider.tsx        # TanStack Query provider
│   └── auth-provider.tsx         # Auth context provider
└── middleware.ts                 # Next.js middleware for route protection
```

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 8+

### Installation

```bash
# Install dependencies
pnpm install
```

### Environment Variables

Create a `.env.local` file in the root directory:

```env
# Backend API URL (default: http://localhost:3000)
NEXT_PUBLIC_API_URL=http://localhost:3000

# Application name (default: SOSMED HUB)
NEXT_PUBLIC_APP_NAME=SOSMED HUB

# Frontend URL (default: http://localhost:3001)
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

### Development

```bash
# Start development server on port 3001
pnpm dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

### Build for Production

```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

### Code Quality

```bash
# Run ESLint
pnpm lint

# Type check without emitting files
npx tsc --noEmit
```

## Authentication & Authorization

### Authentication Flow

1. User submits login form with username and password
2. Backend validates credentials and returns auth tokens via HTTP-only cookies
3. Tokens are automatically included in subsequent requests
4. Access token is used for API calls
5. Refresh token automatically renews sessions

### Role-Based Access Control (RBAC)

| Role | Permissions |
|------|-------------|
| **Admin** | Full access: view all stores, manage users, view audit logs, export data |
| **Ops** | View all stores, trigger sync, export data |
| **Store** | View assigned store only |

### Protected Routes

The following routes require authentication:
- `/dashboard` - Dashboard and analytics
- `/stores` - Store management
- `/users` - User management (Admin only)
- `/export` - Data export

## API Integration

### API Client Structure

The API client (`lib/api.ts`) provides typed endpoint wrappers:

```typescript
// Authentication
api.auth.login(data)
api.auth.logout()
api.auth.me()

// Stores
api.stores.list()
api.stores.get(storeCode)
api.stores.create(data)
api.stores.update(storeCode, data)

// Analytics
api.analytics.overview(storeCode?)
api.analytics.followersTrend(days, storeCode?)

// Users
api.users.list(params)
api.users.create(data)
api.users.update(id, data)
api.users.delete(id)

// And more...
```

### Error Handling

All API errors are automatically handled with:
- User-friendly error messages
- Automatic token refresh on 401 responses
- Network error detection
- Rate limit handling

## Mobile Responsiveness

The application is fully responsive and optimized for mobile devices:

- **Sidebar**: Collapsible on desktop, slide-over sheet on mobile
- **Tables**: Horizontal scroll on desktop, card view on mobile
- **Charts**: Responsive sizing and touch interactions
- **Forms**: Full-width inputs and proper touch targets
- **Navigation**: Hamburger menu on mobile

## Code Style Guidelines

### Imports

```typescript
import Image from "next/image"
import { Component } from "@/components"
import type { Metadata } from "next"
```

- Use `import type` for type-only imports
- Path alias `@/*` maps to project root

### Component Structure

```typescript
"use client"  // Add for client components

import { useState } from "react"

export function ComponentName({ prop }: Props) {
  // Hooks
  const [state, setState] = useState()

  // Event handlers
  const handleClick = () => {
    // ...
  }

  // Render
  return <div>{children}</div>
}
```

### Tailwind CSS

- Use `@theme inline` for CSS variables
- Responsive classes: `className="p-4 md:p-8"`
- Dark mode support: `.dark` class on html element

## Deployment

### Environment Variables for Production

Set the following environment variables for your production environment:

```env
NEXT_PUBLIC_API_URL=https://your-api-domain.com
NEXT_PUBLIC_APP_NAME=SOSMED HUB
NEXT_PUBLIC_APP_URL=https://your-frontend-domain.com
```

### Deployment Platforms

This project can be deployed on any platform that supports Next.js:

- **Vercel** (recommended): Zero-config deployment
- **Netlify**: With Next.js runtime
- **Docker**: Using the included Dockerfile
- **Node.js**: Standalone build output

## Troubleshooting

### Common Issues

**Build fails with TypeScript errors**
```bash
# Check for type errors
npx tsc --noEmit
```

**Styles not working**
```bash
# Rebuild Tailwind CSS
pnpm build
```

**API requests failing**
- Check `NEXT_PUBLIC_API_URL` is correct
- Verify backend is running
- Check browser console for CORS errors

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and linting
4. Submit a pull request

## License

Internal Use Only - © 2024 SOSMED HUB

## Support

For issues and questions, please contact the development team.
