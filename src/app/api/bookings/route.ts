import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const {
      customer_name,
      customer_phone,
      customer_email,
      appointment_note,
      appointment_at,
      service_ids,
      total_price,
      deposit_amount,
      policy_accepted,
    } = body

    // Basic validation
    if (!customer_name || !customer_phone || !customer_email) {
      return NextResponse.json({ error: 'Missing required customer fields.' }, { status: 400 })
    }
    if (!appointment_at) {
      return NextResponse.json({ error: 'Appointment date/time is required.' }, { status: 400 })
    }
    if (!Array.isArray(service_ids) || service_ids.length === 0) {
      return NextResponse.json({ error: 'At least one service must be selected.' }, { status: 400 })
    }
    if (!policy_accepted) {
      return NextResponse.json({ error: 'Policy must be accepted.' }, { status: 400 })
    }

    const supabase = createAdminClient()

    const { data, error } = await supabase
      .from('bookings')
      .insert({
        customer_name: customer_name.trim(),
        customer_phone: customer_phone.trim(),
        customer_email: customer_email.trim().toLowerCase(),
        appointment_note: appointment_note?.trim() ?? null,
        appointment_at,
        service_ids,
        total_price,
        deposit_amount,
        deposit_paid: false,
        status: 'pending',
        policy_accepted: true,
      })
      .select()
      .single()

    if (error) {
      console.error('Booking insert error:', error)
      return NextResponse.json({ error: 'Failed to create booking.' }, { status: 500 })
    }

    // Block the time slot so no one else can book it (non-blocking, best-effort)
    const apptDate = new Date(appointment_at)
    const slotDate = apptDate.toISOString().slice(0, 10)
    const slotTime = apptDate.toISOString().slice(11, 16) // HH:MM UTC — matches stored format
    void supabase.from('time_slots').upsert(
      { slot_date: slotDate, slot_time: slotTime, is_available: false },
      { onConflict: 'slot_date,slot_time' }
    )

    // Fire notification (non-blocking)
    fetch(`${req.nextUrl.origin}/api/notifications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        booking_id: data.id,
        customer_name: data.customer_name,
        customer_email: data.customer_email,
        customer_phone: data.customer_phone,
        appointment_at: data.appointment_at,
      }),
    }).catch(() => {}) // fire-and-forget

    return NextResponse.json({ booking: data }, { status: 201 })
  } catch (e) {
    console.error('Booking route error:', e)
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  // Admin-only: list bookings
  const supabase = createAdminClient()

  const { searchParams } = req.nextUrl
  const status = searchParams.get('status')

  let query = supabase
    .from('bookings')
    .select('*')
    .order('appointment_at', { ascending: true })

  if (status) {
    query = query.eq('status', status)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: 'Failed to fetch bookings.' }, { status: 500 })
  }

  return NextResponse.json({ bookings: data })
}
