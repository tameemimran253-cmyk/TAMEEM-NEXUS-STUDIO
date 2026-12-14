/**
 * Sanitizes and validates an email or identifier string
 */
export function sanitizeEmail(rawEmail?: string, fallback = 'user@example.com'): string {
  if (!rawEmail || typeof rawEmail !== 'string') return fallback;
  const cleaned = rawEmail.trim().replace(/\s+/g, '').replace(/^["']+|["']+$/g, '').toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailRegex.test(cleaned)) {
    return cleaned;
  }
  // If it's a social username or identifier without @, normalize it
  if (cleaned.length > 0) {
    const cleanId = cleaned.replace(/https?:\/\/(www\.)?facebook\.com\//, '').replace(/[^a-z0-9._-]/g, '');
    return `${cleanId || 'member'}@facebook.user`;
  }
  return fallback;
}

/**
 * Sanitizes input strings to strip dangerous HTML/script tags and limit length
 */
export function sanitizeText(raw?: unknown, maxLength = 1000): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>/g, '') // remove HTML tags
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Validates standard email address format
 */
export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email.trim());
}

/**
 * Validates and normalizes URLs
 */
export function isValidUrl(url?: string): boolean {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

