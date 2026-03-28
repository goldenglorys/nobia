import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase'

function isAdmin(req: NextRequest) {
  const session = req.cookies.get('admin_session')
  const secret = process.env.ADMIN_SECRET
  return session && secret && session.value === secret
}

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('policies')
    .select('*')
    .order('sort_order')
  if (error) return NextResponse.json({ error: 'Failed to fetch policies.' }, { status: 500 })
  return NextResponse.json({ policies: data })
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const body = await req.json()
    const { type, title, body: policyBody, sort_order } = body
    if (!type || !title || !policyBody) {
      return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 })
    }
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('policies')
      .insert({ type, title, body: policyBody, sort_order: sort_order ?? 0 })
      .select()
      .single()
    if (error) return NextResponse.json({ error: 'Failed to create policy.' }, { status: 500 })
    return NextResponse.json({ policy: data }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
