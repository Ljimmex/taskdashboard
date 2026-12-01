import disposableDomains from 'disposable-email-domains'

// =============================================================================
// FORBIDDEN PASSWORD PHRASES
// =============================================================================

const FORBIDDEN_PASSWORD_PHRASES = [
  "' or '1'='1",
  "' or 1=1",
  ' or 1=1',
  "'; drop table",
  '; drop table',
  "' drop table",
  'union select',
  'exec(',
  'xp_cmdshell',
  '1=1--',
]

export function containsForbiddenPasswordPhrase(password: string): boolean {
  const normalized = password.toLowerCase()
  return FORBIDDEN_PASSWORD_PHRASES.some((phrase) => normalized.includes(phrase))
}

export function isPasswordSecure(password: string): boolean {
  if (password.length < 8) return false
  if (!/[A-Z]/.test(password)) return false
  if (!/[a-z]/.test(password)) return false
  if (!/\d/.test(password)) return false
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return false
  if (containsForbiddenPasswordPhrase(password)) return false
  return true
}

// =============================================================================
// DISPOSABLE EMAIL DOMAINS
// =============================================================================

const DISPOSABLE_DOMAIN_SET = new Set(disposableDomains as string[])

export function isDisposableEmail(email: string): boolean {
  const atIndex = email.lastIndexOf('@')
  if (atIndex === -1) return false
  const domain = email.slice(atIndex + 1).toLowerCase()
  return DISPOSABLE_DOMAIN_SET.has(domain)
}

// =============================================================================
// CLIENT IP EXTRACTION
// =============================================================================

export function getClientIp(headers: Headers): string {
  const cf = headers.get('cf-connecting-ip')
  if (cf) return cf

  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }

  return '127.0.0.1'
}
