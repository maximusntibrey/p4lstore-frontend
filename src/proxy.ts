import { NextResponse, type NextRequest } from 'next/server';
import { contentSecurityPolicy } from '@/lib/csp';

// Sets the CSP on every page response, reading the environment at request time.
export function proxy(request: NextRequest) {
  const res = NextResponse.next({ request: { headers: request.headers } });
  res.headers.set('Content-Security-Policy', contentSecurityPolicy());
  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
