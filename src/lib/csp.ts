// Content-Security-Policy, built per request so STORE_API_URL set only at runtime still counts.
// No nonce pipeline yet, so inline scripts and styles are allowed for Next.js hydration; eval only in dev.
function imageOrigin(): string {
  try {
    return new URL(process.env.STORE_API_URL || '').origin;
  } catch {
    return '';
  }
}

export function contentSecurityPolicy(): string {
  const dev = process.env.NODE_ENV !== 'production';
  const img = imageOrigin();
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob:${img ? ` ${img}` : ''}`,
    "font-src 'self'",
    `connect-src 'self'${dev ? ' ws: wss:' : ''}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}
