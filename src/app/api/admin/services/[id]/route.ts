import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase'

type Params = { params: { id: string } }

function isAdmin(req: NextRequest) {
  const session = req.cookies.get('admin_session')
  const secret = process.env.ADMIN_SECRET
  return session && secret && session.value === secret
}

export async function PATCH(req: NextRequest, { params }: Params) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const updates = await req.json()
    const allowed = ['name', 'description', 'category', 'duration', 'duration_minutes', 'price', 'image_url', 'is_active', 'sort_order']
    const filtered = Object.fromEntries(Object.entries(updates).filter(([k]) => allowed.includes(k)))
    if (Object.keys(filtered).length === 0) {
      return NextResponse.json({ error: 'No valid fields.' }, { status: 400 })
    }
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('services')
      .update(filtered)
      .eq('id', params.id)
      .select()
      .single()
    if (error) return NextResponse.json({ error: 'Failed to update service.' }, { status: 500 })
    return NextResponse.json({ service: data })
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const supabase = createAdminClient()
  const { error } = await supabase.from('services').delete().eq('id', params.id)
  if (error) return NextResponse.json({ error: 'Failed to delete service.' }, { status: 500 })
  return NextResponse.json({ ok: true })
}
