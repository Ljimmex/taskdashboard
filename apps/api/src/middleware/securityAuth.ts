import { createMiddleware } from 'hono/factory'
import { eq, sql } from 'drizzle-orm'
import { db } from '@/db'
import { users } from '@/db/schema'
import { getClientIp, isDisposableEmail, isPasswordSecure } from '@/lib/security'

const PASSWORD_ENDPOINTS = [
  '/api/auth/sign-up',
  '/api/auth/change-password',
  '/api/auth/email-otp/reset-password',
]

const MAX_ACCOUNTS_PER_IP = 3

function matchesAuthPath(path: string, target: string) {
  // Hono may expose either the full mounted path or the sub-router path.
  return path === target || path === target.replace('/api/auth', '')
}

export const securityAuthMiddleware = createMiddleware(async (c, next) => {
  const path = c.req.path

  // Validate passwords on sensitive auth endpoints
  if (PASSWORD_ENDPOINTS.some((target) => matchesAuthPath(path, target))) {
    const cloned = c.req.raw.clone()
    const body = await cloned.json().catch(() => ({}) as Record<string, unknown>)
    const password =
      typeof body.password === 'string'
        ? body.password
        : typeof body.newPassword === 'string'
          ? body.newPassword
          : undefined

    if (password && !isPasswordSecure(password)) {
      return c.json(
        { error: { message: 'Password does not meet security requirements' } },
        400
      )
    }
  }

  // Validate registration-specific constraints
  if (matchesAuthPath(path, '/api/auth/sign-up')) {
    const cloned = c.req.raw.clone()
    const body = await cloned.json().catch(() => ({}) as Record<string, unknown>)

    if (typeof body.email === 'string' && isDisposableEmail(body.email)) {
      return c.json({ error: { message: 'Disposable email addresses are not allowed' } }, 400)
    }

    const ip = getClientIp(c.req.raw.headers)
    const result = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(eq(users.createdIp, ip))

    if (result[0]?.count >= MAX_ACCOUNTS_PER_IP) {
      return c.json({ error: { message: 'Too many accounts created from this IP address' } }, 429)
    }
  }

  await next()
})
