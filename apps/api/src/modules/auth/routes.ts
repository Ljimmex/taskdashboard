import { Hono } from 'hono'
import { auth } from '../../lib/auth'
import { securityAuthMiddleware } from '../../middleware/securityAuth'

export const authRoutes = new Hono()

// Security validations run before Better Auth handles the request.
authRoutes.use('/*', securityAuthMiddleware)

// Auth routes handler
authRoutes.on(['POST', 'GET'], '/*', (c) => {
  return auth.handler(c.req.raw)
})
