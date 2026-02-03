# Agent Guidelines for sosmed-hub-frontend

This document provides essential information for agentic coding agents working in this repository.

## Project Overview
- **Framework**: Next.js 16.1.6 with App Router
- **Language**: TypeScript 5+ (strict mode enabled)
- **Styling**: Tailwind CSS v4 with @theme inline
- **Package Manager**: pnpm

## Build Commands

### Development
```bash
pnpm dev          # Start development server on http://localhost:3000
pnpm build        # Build for production
pnpm start        # Start production server
```

### Code Quality
```bash
pnpm lint         # Run ESLint
# Type checking: use tsc directly
npx tsc --noEmit  # Type check without emitting files
```

### Testing
No test framework is currently configured. Before adding test dependencies, confirm with the user that testing is needed and which framework to use.

## Code Style Guidelines

### Imports
- Use `import type { ... }` for type-only imports
- Group imports: external libraries → internal modules → type imports
- Path alias `@/*` maps to the project root

Example:
```typescript
import Image from "next/image";
import { Component } from "@/components";
import type { Metadata } from "next";
```

### TypeScript
- Strict mode is enabled - no implicit any
- Explicitly type exported functions and components
- Use `Readonly` for component props that shouldn't be mutated
- Prefer explicit return types for public API functions

Example:
```typescript
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <html lang="en">{children}</html>;
}
```

### React/Next.js
- Use Server Components by default (default in Next.js 16)
- Client Components: add `"use client"` at the top of the file
- Use `export const metadata: Metadata` for page metadata
- Use Next.js Image component for all images

### Naming Conventions
- Components: PascalCase (`UserProfile.tsx`)
- Functions/Variables: camelCase (`getUserData`)
- Constants: UPPER_SNAKE_CASE (`API_BASE_URL`)
- Files: lowercase with kebab-case or PascalCase for components

### Formatting
- Indentation: 2 spaces
- Quotes: Double quotes for strings
- Semicolons: Required
- JSX closing tags: Self-closing when no children

Example:
```typescript
<div className="flex items-center justify-center">
  <Image src="/logo.png" alt="Logo" width={100} height={100} />
</div>
```

### Styling (Tailwind CSS v4)
- Use Tailwind utility classes
- CSS variables for theming: `--background`, `--foreground`
- Define custom colors/values in `app/globals.css` @theme block
- Dark mode: use `dark:` prefix with Tailwind utilities

Example:
```css
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
}
```

### Error Handling
- Use try-catch blocks for async operations
- Return error responses from API routes appropriately
- Log errors to console for debugging in development
- Don't expose sensitive error details in production

Example:
```typescript
try {
  const data = await fetchData();
  return data;
} catch (error) {
  console.error("Failed to fetch data:", error);
  throw new Error("Data fetch failed");
}
```

## Definition of Done

Before marking any task complete, ensure:
1. ✅ Build succeeds: `pnpm build`
2. ✅ Linting passes: `pnpm lint`
3. ✅ Type checking passes: `npx tsc --noEmit`
4. ✅ Code follows conventions above
5. ✅ No console errors or warnings in development

## Project Structure
- `app/` - Next.js App Router pages and layouts
- `public/` - Static assets
- `next.config.ts` - Next.js configuration
- `tsconfig.json` - TypeScript configuration with path aliases
- `eslint.config.mjs` - ESLint configuration
- `postcss.config.mjs` - PostCSS + Tailwind CSS v4 configuration

## Guardrails
- ⚠️ Do NOT add new dependencies without explicit user confirmation
- ⚠️ Do NOT modify public API contracts without updating types, tests, and docs
- ⚠️ Do NOT introduce solutions that conflict with existing patterns
- ⚠️ When uncertain about business logic or requirements, STOP and ask questions

## Notes
- This is a fresh Next.js project - patterns are being established
- Currently no tests - testing approach should be confirmed before adding
- The project uses pnpm workspace configuration
