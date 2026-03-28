import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase'

type Params = { params: { id: string } }

const VALID_STATUSES = ['pending', 'confirmed', 'cancelled', 'completed']

export async function PATCH(req: NextRequest, { params }: Params) {
  // Admin-only
  const session = req.cookies.get('admin_session')
  const secret = process.env.ADMIN_SECRET
  if (!session || !secret || session.value !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { status, deposit_paid } = await req.json()

    if (status !== undefined && !VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Invalid status value.' }, { status: 400 })
    }

    const updates: Record<string, unknown> = {}
    if (status !== undefined) updates.status = status
    if (typeof deposit_paid === 'boolean') updates.deposit_paid = deposit_paid

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update.' }, { status: 400 })
    }

    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('bookings')
      .update(updates)
      .eq('id', params.id)
      .select()
      .single()

    if (error) {
      console.error('Booking update error:', error)
      return NextResponse.json({ error: 'Failed to update booking.' }, { status: 500 })
    }

    // If booking was cancelled, free the time slot
    if (status === 'cancelled' && data.appointment_at) {
      const apptDate = new Date(data.appointment_at)
      const slotDate = apptDate.toISOString().slice(0, 10)
      const slotTime = apptDate.toISOString().slice(11, 16)
      void supabase.from('time_slots').delete()
        .eq('slot_date', slotDate)
        .eq('slot_time', slotTime)
    }

    return NextResponse.json({ booking: data })
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}

export async function GET(req: NextRequest, { params }: Params) {
  // Admin-only
  const session = req.cookies.get('admin_session')
  const secret = process.env.ADMIN_SECRET
  if (!session || !secret || session.value !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', params.id)
    .single()

  if (error) {
    return NextResponse.json({ error: 'Booking not found.' }, { status: 404 })
  }

  return NextResponse.json({ booking: data })
}
