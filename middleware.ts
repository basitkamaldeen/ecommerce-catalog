import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Simple middleware that only checks for cookie existence
// No JWT verification here - that happens in the API routes
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Only protect admin routes (except login page)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const token = request.cookies.get('auth_token')?.value;
    
    // If no token cookie exists, redirect to login
    if (!token) {
      const url = new URL('/admin/login', request.url);
      return NextResponse.redirect(url);
    }
    
    // Token exists - allow access (verification happens in API routes)
    return NextResponse.next();
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: '/admin/:path*',
};