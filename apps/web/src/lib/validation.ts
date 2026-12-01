// =============================================================================
// SECURITY VALIDATION HELPERS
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

// A small client-side blocklist for immediate UX feedback. The backend uses a
// full blocklist and is the authoritative source of truth.
const DISPOSABLE_EMAIL_DOMAINS = new Set([
  '10minutemail.com',
  'tempmail.com',
  'mailinator.com',
  'guerrillamail.com',
  'throwawaymail.com',
  'yopmail.com',
  'getairmail.com',
  'fakeinbox.com',
  'temp-mail.org',
  'maildrop.cc',
  'harakirimail.com',
  'sharklasers.com',
  'getnada.com',
  'burnermail.io',
  'tempail.com',
  'mintemail.com',
  'fakemail.net',
  'emailondeck.com',
  'tempmailbox.com',
  'mailnesia.com',
  'tempinbox.com',
  'trashmail.com',
  'mytrashmail.com',
  'spamgourmet.com',
  'mailcatch.com',
  'jetable.org',
  'spambox.us',
  'mailme.lv',
  'dispostable.com',
  'anonymbox.com',
  'deadaddress.com',
  'urltc.com',
  'uymail.com',
  'mailboxy.fun',
  'temporarymail.com',
  'moakt.com',
  'tmpmail.org',
  'tempm.com',
  'mailforspam.com',
  'smashmail.de',
  'wegwerfemail.de',
  'wegwerfmail.de',
  'wegwerfmail.net',
  'wegwerfmail.org',
  'trash-mail.com',
  'trashmail.net',
  'yopmail.fr',
  'yopmail.net',
  'cool.fr.nf',
  'jetable.fr.nf',
  'nospam.ze.tc',
  'nomail.xl.cx',
  'mega.zik.dj',
  'speed.1s.fr',
  'courriel.fr.nf',
  'moncourrier.fr.nf',
  'monemail.fr.nf',
  'monmail.fr.nf',
])

export function isDisposableEmail(email: string): boolean {
  const atIndex = email.lastIndexOf('@')
  if (atIndex === -1) return false
  const domain = email.slice(atIndex + 1).toLowerCase()
  return DISPOSABLE_EMAIL_DOMAINS.has(domain)
}

// =============================================================================
// PASSWORD STRENGTH REQUIREMENTS
// =============================================================================

export type PasswordRequirement = {
  key: 'length' | 'uppercase' | 'lowercase' | 'number' | 'special' | 'forbidden'
  label: string
  met: boolean
}

export function getPasswordRequirements(password: string): PasswordRequirement[] {
  return [
    { key: 'length', label: 'At least 8 characters', met: password.length >= 8 },
    { key: 'uppercase', label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { key: 'lowercase', label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { key: 'number', label: 'One number', met: /\d/.test(password) },
    {
      key: 'special',
      label: 'One special character',
      met: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    },
    {
      key: 'forbidden',
      label: 'No forbidden SQL phrases',
      met: !containsForbiddenPasswordPhrase(password),
    },
  ]
}

export function isPasswordSecure(password: string): boolean {
  return getPasswordRequirements(password).every((req) => req.met)
}
