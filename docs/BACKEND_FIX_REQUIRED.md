# 🚨 URGENT: Backend CORS Fix Required

## Problem Summary

Your frontend is correctly configured, but **backend CORS is blocking cookies**.

### Current Situation
```
✅ Frontend: withCredentials: true (DONE)
❌ Backend: CORS not allowing credentials
❌ Result: Cookies not sent/received
```

---

## Quick Fix for Backend

### Step 1: Check Your Backend Framework

<details>
<summary><b>Express.js</b></summary>

```bash
npm install cors cookie-parser
```

```typescript
import cors from 'cors'
import cookieParser from 'cookie-parser'

// BEFORE routes, add:
app.use(cors({
  origin: 'http://localhost:3001',  // ⚠️ CRITICAL: Your frontend URL
  credentials: true,                 // ⚠️ CRITICAL: Enable cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

app.use(cookieParser())
```
</details>

<details>
<summary><b>Fastify</b></summary>

```bash
npm install @fastify/cors @fastify/cookie
```

```typescript
import cors from '@fastify/cors'
import cookie from '@fastify/cookie'

await fastify.register(cors, {
  origin: 'http://localhost:3001',
  credentials: true,
})

await fastify.register(cookie)
```
</details>

<details>
<summary><b>NestJS</b></summary>

```typescript
// main.ts
async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  
  app.enableCors({
    origin: 'http://localhost:3001',  // ⚠️ Your frontend URL
    credentials: true,                 // ⚠️ Enable cookies
  })
  
  app.use(require('cookie-parser')())
  
  await app.listen(3000)
}
```
</details>

---

### Step 2: Fix Cookie Settings in Login Route

When setting cookies after successful login:

```typescript
// ❌ WRONG - Will not work
response.cookie('access_token', token, {
  httpOnly: true,
  secure: true,       // ❌ Don't use secure on http://localhost
  sameSite: 'strict', // ❌ Strict blocks cross-origin cookies
})

// ✅ CORRECT - Will work
response.cookie('access_token', token, {
  httpOnly: true,
  secure: false,      // ✅ false for development (http)
  sameSite: 'lax',    // ✅ lax allows cross-origin
  maxAge: 15 * 60 * 1000,
  path: '/',
})

response.cookie('refresh_token', refreshToken, {
  httpOnly: true,
  secure: false,
  sameSite: 'lax',
  maxAge: 30 * 24 * 60 * 60 * 1000,
  path: '/',
})
```

---

### Step 3: Verify CORS Headers

After making changes, run this command to test:

```bash
cd /media/muhrobby/DataExternal/Project/sosmed-hub-frontend
./scripts/check-cors.sh
```

**Expected Output:**
```
✅ Access-Control-Allow-Origin: http://localhost:3001
✅ Access-Control-Allow-Credentials: true
✅ Set-Cookie: access_token=...
✅ Set-Cookie: refresh_token=...
```

---

## Testing Checklist

After backend fix:

1. **Test OPTIONS preflight:**
   ```bash
   curl -X OPTIONS http://localhost:3000/user-auth/login \
     -H "Origin: http://localhost:3001" \
     -i | grep "Access-Control"
   ```
   
   Should show:
   ```
   Access-Control-Allow-Origin: http://localhost:3001
   Access-Control-Allow-Credentials: true
   ```

2. **Test POST login:**
   ```bash
   curl -X POST http://localhost:3000/user-auth/login \
     -H "Origin: http://localhost:3001" \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","password":"admin123"}' \
     -i | grep "Set-Cookie"
   ```
   
   Should show:
   ```
   Set-Cookie: access_token=...
   Set-Cookie: refresh_token=...
   ```

3. **Test in browser:**
   - Open http://localhost:3001/login
   - Open DevTools → Network tab
   - Enter credentials and click Login
   - Check "login" request:
     - Response Headers should have `Set-Cookie`
     - Application tab should show cookies
   - Next request should include `Cookie` header

---

## Common Backend Mistakes

### ❌ Mistake 1: CORS After Routes
```typescript
// WRONG - CORS must come FIRST
app.use('/api', routes)
app.use(cors(config))  // Too late!

// CORRECT
app.use(cors(config))  // First!
app.use('/api', routes)
```

### ❌ Mistake 2: Wrong Origin
```typescript
// WRONG
origin: 'http://localhost:3000'  // This is backend URL!

// CORRECT  
origin: 'http://localhost:3001'  // Frontend URL
```

### ❌ Mistake 3: Wildcard with Credentials
```typescript
// WRONG - Cannot use * with credentials
origin: '*',
credentials: true,

// CORRECT
origin: 'http://localhost:3001',
credentials: true,
```

### ❌ Mistake 4: Missing Preflight Handler
```typescript
// Some frameworks need explicit OPTIONS handler
app.options('*', cors(config))  // Add this if using Express
```

---

## What Your Backend Logs Should Show

### Before Fix:
```
hasCookie: false
cookieHeader: "appearance=light; g_state=..."  // ❌ No JWT tokens!
No access token found
```

### After Fix:
```
hasCookie: true
cookieHeader: "access_token=eyJhbG...; refresh_token=eyJhbG..."  // ✅ JWT tokens present!
Request authenticated successfully
```

---

## Files to Modify in Your Backend

1. **Main server file** (`index.ts`, `main.ts`, `app.ts`)
   - Add CORS middleware with `credentials: true`
   - Set `origin: 'http://localhost:3001'`

2. **Auth controller/route** (`auth.controller.ts`, `auth.routes.ts`)
   - Fix cookie settings: `secure: false`, `sameSite: 'lax'`

3. **Environment variables** (`.env`)
   - Add `FRONTEND_URL=http://localhost:3001`

---

## Production Notes

For production deployment (HTTPS):

```typescript
app.use(cors({
  origin: process.env.FRONTEND_URL,  // https://your-domain.com
  credentials: true,
}))

// Cookies for production
response.cookie('access_token', token, {
  httpOnly: true,
  secure: true,        // ✅ true for HTTPS
  sameSite: 'none',    // ✅ none for cross-domain HTTPS
  domain: '.your-domain.com',  // Share across subdomains
  path: '/',
})
```

---

## Need Help?

1. **Run CORS check script:**
   ```bash
   ./scripts/check-cors.sh
   ```

2. **Check browser console:**
   - Look for CORS errors
   - Check Network tab → Response Headers

3. **Check backend logs:**
   - Should show `hasCookie: true` after fix
   - Should show cookie values in logs

4. **See full examples:**
   - `docs/BACKEND_CORS_CONFIG.md` - Detailed explanation
   - `docs/BACKEND_CORS_EXAMPLES.js` - Copy-paste code examples

---

## Summary

**Frontend is 100% ready. The issue is BACKEND CORS configuration.**

**Required backend changes:**
1. ✅ Add CORS middleware with `credentials: true`
2. ✅ Set `origin: 'http://localhost:3001'` (frontend URL)
3. ✅ Set cookies with `sameSite: 'lax'` and `secure: false`
4. ✅ Apply CORS middleware BEFORE routes

**After fixing backend, login will work immediately - no frontend changes needed!**
