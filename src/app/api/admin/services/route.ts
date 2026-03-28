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
    .from('services')
    .select('*')
    .order('category')
    .order('sort_order')
  if (error) return NextResponse.json({ error: 'Failed to fetch services.' }, { status: 500 })
  return NextResponse.json({ services: data })
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const body = await req.json()
    const { name, description, category, duration, duration_minutes, price, image_url, is_active, sort_order } = body
    if (!name || !category || !duration || !duration_minutes || price === undefined) {
      return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 })
    }
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('services')
      .insert({ name, description, category, duration, duration_minutes, price, image_url, is_active: is_active ?? true, sort_order: sort_order ?? 0 })
      .select()
      .single()
    if (error) return NextResponse.json({ error: 'Failed to create service.' }, { status: 500 })
    return NextResponse.json({ service: data }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
