import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Protect all /admin routes (except /admin/login)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const session = request.cookies.get('admin_session')
    const secret = process.env.ADMIN_SECRET

    if (!session || !secret || session.value !== secret) {
      const loginUrl = new URL('/admin/login', request.url)
      loginUrl.searchParams.set('from', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  // Protect internal admin API routes (the login endpoint itself is exempt)
  if (pathname.startsWith('/api/admin') && pathname !== '/api/admin/login') {
    const session = request.cookies.get('admin_session')
    const secret = process.env.ADMIN_SECRET
    if (!session || !secret || session.value !== secret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
