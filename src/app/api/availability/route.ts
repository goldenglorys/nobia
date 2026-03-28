import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'

// GET /api/availability?date=YYYY-MM-DD
// Returns time strings that are blocked for a given date
export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get('date')
  if (!date) return NextResponse.json({ blocked: [] })

  const supabase = createServerClient()
  const { data } = await supabase
    .from('time_slots')
    .select('slot_time')
    .eq('slot_date', date)
    .eq('is_available', false)

  const blocked = (data ?? []).map((r: { slot_time: string }) => {
    // slot_time comes as 'HH:MM:SS', normalise to 'HH:MM'
    return r.slot_time.slice(0, 5)
  })

  return NextResponse.json({ blocked })
}
