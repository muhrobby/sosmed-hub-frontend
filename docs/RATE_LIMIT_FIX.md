# Rate Limit Error Fix

## Problem
Error "Too many requests" muncul di AuthProvider karena:
1. **React Strict Mode** di development me-mount component 2x
2. **Hot Reload** menyebabkan re-initialization berulang
3. **Multiple API calls** ke `/user-auth/me` dalam waktu singkat

## Solution

### 1. Added Double Mount Protection
**File:** `providers/auth-provider.tsx`

```typescript
const mountedRef = useRef(false)

// Prevents React Strict Mode double-mount issue
if (mountedRef.current) {
  return
}
mountedRef.current = true
```

### 2. Created Auth Cache System
**File:** `lib/auth-cache.ts`

- In-memory cache with TTL (Time To Live)
- Prevents duplicate API calls within 5 seconds
- Auto-expires stale data
- Includes debounce/throttle utilities

### 3. Integrated Cache in Auth Flow

**Before:**
```typescript
// Every render = new API call
const meData = await api.auth.me()
```

**After:**
```typescript
// Check cache first
const cachedUser = authCache.get<User>('auth:me')
if (cachedUser) {
  return cachedUser // No API call
}

// Only call API if cache miss
const meData = await api.auth.me()
authCache.set('auth:me', user, 5000) // Cache for 5s
```

### 4. Cache Clearing on Logout

**File:** `stores/auth-store.ts`

```typescript
logout: () => {
  authCache.clear('auth:me') // Clear cached data
  return set({ ...initialState })
}
```

### 5. Better Error Logging

**File:** `lib/logger.ts`

- Rate limit errors now show as `warn` instead of `error`
- Less noisy console output in development

## Files Modified

```
Created:
└── lib/auth-cache.ts           # New cache utility

Modified:
├── providers/auth-provider.tsx # Added cache + mount protection
├── stores/auth-store.ts        # Clear cache on logout
└── lib/logger.ts              # Downgrade rate limit to warning
```

## Testing

1. **Start dev server:**
   ```bash
   npm run dev
   ```

2. **Open browser and check console:**
   - Should NOT see repeated "Auth check failed" errors
   - Only 1 call to `/user-auth/me` on page load
   - Subsequent refreshes use cached data (if within 5s)

3. **Test logout:**
   - Cache should be cleared
   - Next login makes fresh API call

## Configuration

Adjust cache TTL in `providers/auth-provider.tsx`:

```typescript
// Cache for 10 seconds instead of 5
authCache.set(CACHE_KEY, user, 10000)
```

## Backend Recommendation

If rate limiting is too aggressive, consider:

```typescript
// Backend rate limit config
rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Allow 100 requests per window (was too low)
  skipSuccessfulRequests: true, // Don't count successful requests
})
```
