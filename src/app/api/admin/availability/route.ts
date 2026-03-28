import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase'

function isAdmin(req: NextRequest) {
  const session = req.cookies.get('admin_session')
  const secret = process.env.ADMIN_SECRET
  return session && secret && session.value === secret
}

// GET /api/admin/availability?date=YYYY-MM-DD — all slots for a date
export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const date = req.nextUrl.searchParams.get('date')
  if (!date) return NextResponse.json({ error: 'date param required' }, { status: 400 })

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('time_slots')
    .select('*')
    .eq('slot_date', date)
    .order('slot_time')
  if (error) return NextResponse.json({ error: 'Failed to fetch slots.' }, { status: 500 })
  return NextResponse.json({ slots: data ?? [] })
}

// POST /api/admin/availability — upsert a slot
// Body: { slot_date: 'YYYY-MM-DD', slot_time: 'HH:MM', is_available: boolean }
export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { slot_date, slot_time, is_available } = await req.json()
    if (!slot_date || !slot_time || typeof is_available !== 'boolean') {
      return NextResponse.json({ error: 'slot_date, slot_time and is_available required.' }, { status: 400 })
    }
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('time_slots')
      .upsert({ slot_date, slot_time, is_available }, { onConflict: 'slot_date,slot_time' })
      .select()
      .single()
    if (error) return NextResponse.json({ error: 'Failed to update slot.' }, { status: 500 })
    return NextResponse.json({ slot: data })
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}

// DELETE /api/admin/availability — remove a slot entry (makes it default available)
export async function DELETE(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { slot_date, slot_time } = await req.json()
    if (!slot_date || !slot_time) return NextResponse.json({ error: 'slot_date and slot_time required.' }, { status: 400 })
    const supabase = createAdminClient()
    const { error } = await supabase
      .from('time_slots')
      .delete()
      .eq('slot_date', slot_date)
      .eq('slot_time', slot_time)
    if (error) return NextResponse.json({ error: 'Failed to delete slot.' }, { status: 500 })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
