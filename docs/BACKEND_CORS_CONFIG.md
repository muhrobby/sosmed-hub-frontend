# CORS Configuration Guide for Backend

## Problem
Browser blocks cookies from being sent to backend due to CORS restrictions.

**Symptoms:**
- Browser sends OPTIONS preflight request
- POST request succeeds but cookies are not sent
- Backend logs show `hasCookie: false`
- Login appears to work but subsequent requests fail with 401

---

## Solution: Fix Backend CORS Configuration

### Required Backend CORS Settings

Your backend **MUST** have the following CORS configuration:

```typescript
import cors from 'cors'

// Express.js example
app.use(cors({
  origin: 'http://localhost:3001',  // ⚠️ IMPORTANT: Must match frontend URL exactly
  credentials: true,                 // ⚠️ REQUIRED: Allow cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization',
    'X-Requested-With',
    'Accept',
  ],
  exposedHeaders: ['Set-Cookie'],
  maxAge: 86400, // 24 hours - cache preflight for better performance
}))
```

### Fastify Example

```typescript
import fastify from 'fastify'
import cors from '@fastify/cors'

const app = fastify()

await app.register(cors, {
  origin: 'http://localhost:3001',  // Frontend URL
  credentials: true,                 // Allow cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
})
```

### NestJS Example

```typescript
// main.ts
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  
  app.enableCors({
    origin: 'http://localhost:3001',  // Frontend URL
    credentials: true,                 // Allow cookies
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type,Authorization',
  })
  
  await app.listen(3000)
}
bootstrap()
```

---

## Critical Points

### 1. Origin Must Match Exactly

```typescript
// ❌ WRONG - Will not work
origin: '*'  // Cannot use wildcard with credentials: true

// ❌ WRONG - Protocol mismatch
origin: 'https://localhost:3001'  // Frontend uses http

// ✅ CORRECT
origin: 'http://localhost:3001'  // Exact match
```

### 2. Credentials Must Be True

```typescript
// ❌ WRONG
credentials: false  // Cookies will not be sent

// ✅ CORRECT  
credentials: true   // Enables cookies
```

### 3. Cookie Configuration

Ensure your backend sets cookies correctly:

```typescript
// When setting cookies after login
response.cookie('access_token', token, {
  httpOnly: true,      // Prevent JavaScript access
  secure: false,       // ⚠️ Set to false in development (http)
  sameSite: 'lax',     // ⚠️ 'strict' won't work cross-origin
  maxAge: 15 * 60 * 1000,  // 15 minutes
  path: '/',           // Available to all routes
})

response.cookie('refresh_token', refreshToken, {
  httpOnly: true,
  secure: false,       // ⚠️ Set to false in development
  sameSite: 'lax',     // ⚠️ Important for CORS
  maxAge: 30 * 24 * 60 * 60 * 1000,  // 30 days
  path: '/',
})
```

**Important Cookie Settings:**
- `secure: false` in development (http), `true` in production (https)
- `sameSite: 'lax'` or `'none'` for cross-origin (NOT `'strict'`)
- `httpOnly: true` for security
- `path: '/'` to make cookie available to all routes

---

## Testing CORS Configuration

### 1. Check Preflight Response

Open Chrome DevTools → Network tab, filter by "login"

**OPTIONS Request Should Return:**
```
Status: 204 No Content

Headers:
Access-Control-Allow-Origin: http://localhost:3001
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Max-Age: 86400
```

### 2. Check POST Request

**POST Request Should Include:**
```
Request Headers:
Origin: http://localhost:3001
Cookie: (none on first login)

Response Headers:
Access-Control-Allow-Origin: http://localhost:3001
Access-Control-Allow-Credentials: true
Set-Cookie: access_token=...; Path=/; HttpOnly; SameSite=Lax
Set-Cookie: refresh_token=...; Path=/; HttpOnly; SameSite=Lax
```

### 3. Check Subsequent Requests

After login, all requests should include:
```
Request Headers:
Cookie: access_token=...; refresh_token=...
```

---

## Common Mistakes

### ❌ Mistake 1: Using Wildcard Origin
```typescript
origin: '*'  // DOES NOT WORK with credentials
```

### ❌ Mistake 2: SameSite=Strict
```typescript
sameSite: 'strict'  // Will block cross-origin cookies
```

### ❌ Mistake 3: Secure Cookie on HTTP
```typescript
secure: true  // Will not send cookie over http://localhost
```

### ❌ Mistake 4: Wrong Origin
```typescript
origin: 'http://localhost:3000'  // Backend port, not frontend!
```

### ❌ Mistake 5: CORS Middleware After Routes
```typescript
// WRONG ORDER
app.use('/api', routes)
app.use(cors(config))  // Too late!

// CORRECT ORDER
app.use(cors(config))  // First!
app.use('/api', routes)
```

---

## Production Configuration

For production (HTTPS):

```typescript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'https://your-domain.com',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

// Cookie settings for production
response.cookie('access_token', token, {
  httpOnly: true,
  secure: true,        // ✅ true for HTTPS
  sameSite: 'none',    // ✅ 'none' for cross-domain HTTPS
  maxAge: 15 * 60 * 1000,
  path: '/',
  domain: '.your-domain.com',  // Allow subdomains
})
```

---

## Verification Checklist

After fixing backend CORS:

- [ ] OPTIONS preflight returns 204 with correct headers
- [ ] POST /user-auth/login returns Set-Cookie headers
- [ ] Cookies appear in Chrome DevTools → Application → Cookies
- [ ] GET /user-auth/me includes Cookie header
- [ ] Backend logs show `hasCookie: true`
- [ ] No CORS errors in browser console
- [ ] Login redirects to dashboard successfully

---

## Current Frontend Configuration (Already Fixed)

Frontend is already configured correctly with:
```typescript
const apiClient = axios.create({
  baseURL: 'http://localhost:3000',
  withCredentials: true,  // ✅ Enabled
})
```

**The issue is on the BACKEND side - CORS must allow credentials!**
