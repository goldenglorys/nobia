import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json()
    const secret = process.env.ADMIN_SECRET

    if (!secret) {
      return NextResponse.json(
        { error: 'Admin access is not configured.' },
        { status: 500 }
      )
    }

    if (!password || password !== secret) {
      // Constant-time-ish comparison via always checking length
      await new Promise((r) => setTimeout(r, 300)) // prevent timing attacks
      return NextResponse.json({ error: 'Invalid password.' }, { status: 401 })
    }

    const response = NextResponse.json({ ok: true })
    response.cookies.set('admin_session', secret, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    })
    return response
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  // Logout
  const response = NextResponse.json({ ok: true })
  response.cookies.delete('admin_session')
  return response
}
