# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SOSMED HUB is a TikTok Content Reporting Hub frontend - a Next.js 16 application for managing and analyzing TikTok store content performance. It provides dashboard analytics, store management, user administration, sync operations, and audit logging.

- **Framework**: Next.js 16.1.6 with App Router (Server Components by default)
- **Language**: TypeScript 5+ with strict mode
- **Styling**: Tailwind CSS v4 with @theme inline, shadcn/ui components
- **State Management**: Zustand for auth, TanStack Query for server state
- **Package Manager**: pnpm

## Build Commands

```bash
pnpm dev          # Start development server on http://localhost:3000
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
npx tsc --noEmit  # Type check without emitting files
```

## Environment Variables

Required environment variables (see `.env.example`):
- `NEXT_PUBLIC_API_URL` - Backend API base URL (default: `http://localhost:3000`)
- `NEXT_PUBLIC_APP_NAME` - Application name (default: "SOSMED HUB")
- `NEXT_PUBLIC_APP_URL` - Frontend URL (default: `http://localhost:3001`)

## Architecture

### Directory Structure

```
app/                    # Next.js App Router pages and layouts
  (dashboard)/          # Route group for dashboard pages (shared layout)
  dashboard/            # Dashboard pages
  login/                # Authentication pages
  layout.tsx            # Root layout with providers
  globals.css           # Global styles with Tailwind @theme
components/             # React components
  ui/                   # shadcn/ui components (auto-generated)
  *.tsx                 # Feature components (forms, tables, charts, etc.)
lib/                    # Utility functions and API client
  api.ts                # Axios-based API client with typed endpoints
  utils.ts              # Helper utilities (cn, etc.)
stores/                 # Zustand state stores
  auth-store.ts         # Authentication and authorization state
hooks/                  # Custom React hooks
types/                  # TypeScript type definitions
  api.ts                # API request/response types
  index.ts              # Export barrel
providers/              # React context providers
  query-provider.tsx    # TanStack Query provider with auth integration
middleware.ts           # Next.js middleware for route protection
```

### API Client (`lib/api.ts`)

Centralized Axios client with:
- Request/response interceptors for auth token refresh
- Automatic redirect to login on 401 (after failed refresh)
- Typed endpoint wrappers via `api.auth`, `api.stores`, `api.analytics`, etc.
- Error handling with user-friendly messages
- File download and upload helpers

API endpoints return standard shape: `{ success: boolean, data: T, message?: string }`

### Authentication & Authorization

- **Middleware**: Protects `/dashboard`, `/stores`, `/users` routes by checking `access_token` and `refresh_token` cookies
- **Auth Store** (`stores/auth-store.ts`): Zustand store managing user state, roles, permissions
- **Role-Based Access Control (RBAC)**:
  - `Admin`: Full access (VIEW_ALL_STORES, MANAGE_USERS, VIEW_AUDIT_LOGS, etc.)
  - `Ops`: View all stores, trigger sync, export data
  - `Store`: View assigned store only
- **Permission Checks**: Use `useAuth()` hook's `hasPermission()`, `hasRole()`, `canViewAllStores()`, etc.

### State Management Strategy

- **Zustand** (`stores/auth-store.ts`): Client-side auth state (user, permissions, roles)
- **TanStack Query**: Server state with 5min stale time, auto-refetch on focus/reconnect
- **Cookies**: Auth tokens (`access_token`, `refresh_token`) set by backend

### Route Groups

The app uses `(dashboard)` route group for pages sharing a common layout (sidebar navigation). Files in this directory don't affect the URL path.

### Styling System

- **Tailwind CSS v4**: Uses `@theme inline` in `app/globals.css`
- **CSS Variables**: Colors defined in `:root` and `.dark` using OKLCH
- **shadcn/ui**: Components in `components/ui/` (Radix UI primitives)
- **Dark Mode**: Class-based (`.dark` on html element)

## Code Style Guidelines

### Imports

```typescript
import Image from "next/image"
import { Component } from "@/components"
import type { Metadata } from "next"
```

- Use `import type` for type-only imports
- Group: external libraries → internal modules → type imports
- Path alias `@/*` maps to project root

### TypeScript

```typescript
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return <html lang="en">{children}</html>
}
```

- Strict mode enabled - no implicit any
- Use `Readonly` for component props
- Prefer explicit return types for public API functions

### React/Next.js

- Server Components by default (add `"use client"` when needed)
- Use `export const metadata: Metadata` for page metadata
- Use Next.js Image component for images

### Formatting

- Indentation: 2 spaces
- Quotes: Double quotes
- Semicolons: Required
- Self-closing tags when no children

## Definition of Done

Before marking tasks complete:
1. Build succeeds: `pnpm build`
2. Linting passes: `pnpm lint`
3. Type checking passes: `npx tsc --noEmit`
4. Code follows conventions above
5. No console errors/warnings in development

## Guardrails

- Do NOT add dependencies without user confirmation
- Do NOT modify API contracts without updating types
- Do NOT introduce patterns that conflict with existing architecture
- When uncertain about business logic, STOP and ask questions
