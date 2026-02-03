# Backend CORS Configuration Examples

> Copy the relevant examples to your backend project to enable proper cookie-based authentication.

## Express.js

```typescript
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'

const app = express()

// 1. CORS Configuration (MUST be before routes)
app.use(cors({
  origin: 'http://localhost:3001',  // ⚠️ Frontend URL - must match exactly
  credentials: true,                 // ⚠️ REQUIRED for cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
  ],
  exposedHeaders: ['Set-Cookie'],
  maxAge: 86400, // Cache preflight for 24 hours
}))

// 2. Cookie Parser
app.use(cookieParser())

// 3. JSON Parser
app.use(express.json())

// 4. Your routes
app.post('/user-auth/login', (req, res) => {
  // ... your login logic ...
  
  // Set cookies with correct options
  res.cookie('access_token', accessToken, {
    httpOnly: true,
    secure: false,      // false for http (development)
    sameSite: 'lax',    // 'lax' for cross-origin
    maxAge: 15 * 60 * 1000, // 15 minutes
    path: '/',
  })
  
  res.cookie('refresh_token', refreshToken, {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    path: '/',
  })
  
  res.json({
    success: true,
    data: {
      user: { /* user data */ },
      expiresIn: 900,
    },
  })
})

app.get('/user-auth/me', (req, res) => {
  // Read token from cookie
  const token = req.cookies.access_token
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'No access token found',
    })
  }
  
  // Verify token and return user data
  // ...
})
```

## Fastify

```typescript
import Fastify from 'fastify'
import cors from '@fastify/cors'
import cookie from '@fastify/cookie'

const fastify = Fastify()

// 1. Register CORS
await fastify.register(cors, {
  origin: 'http://localhost:3001',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
})

// 2. Register Cookie
await fastify.register(cookie)

// 3. Routes
fastify.post('/user-auth/login', async (request, reply) => {
  // ... login logic ...
  
  reply
    .setCookie('access_token', accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 900, // seconds
      path: '/',
    })
    .setCookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 2592000, // 30 days in seconds
      path: '/',
    })
    .send({
      success: true,
      data: { user, expiresIn: 900 },
    })
})
```

## NestJS

### main.ts

```typescript
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import * as cookieParser from 'cookie-parser'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  
  // Enable CORS
  app.enableCors({
    origin: 'http://localhost:3001',
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type,Authorization',
  })
  
  // Use cookie parser
  app.use(cookieParser())
  
  await app.listen(3000)
}
bootstrap()
```

### auth.controller.ts

```typescript
import { Controller, Post, Get, Res, Req } from '@nestjs/common'
import { Response, Request } from 'express'

@Controller('user-auth')
export class AuthController {
  @Post('login')
  async login(@Res() res: Response) {
    // ... login logic ...
    
    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000,
      path: '/',
    })
    
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    })
    
    return res.json({
      success: true,
      data: { user, expiresIn: 900 },
    })
  }
  
  @Get('me')
  async me(@Req() req: Request) {
    const token = req.cookies['access_token']
    
    if (!token) {
      throw new UnauthorizedException('No access token found')
    }
    
    // Verify and return user
    // ...
  }
}
```

## Environment Variables

Add to your backend `.env` file:

```env
FRONTEND_URL=http://localhost:3001
COOKIE_SECRET=your-secret-key-here
```

Then use in code:

```typescript
origin: process.env.FRONTEND_URL || 'http://localhost:3001'
```
