import { NextRequest, NextResponse } from 'next/server'

/**
 * Notification stub — wire up Resend (email) and/or Twilio (SMS) here.
 *
 * This route is called internally by /api/bookings after a successful booking.
 * It sends:
 *   1. Confirmation email to the customer (via Resend)
 *   2. SMS reminder to the customer 24h before (via Twilio — schedule separately)
 *   3. Internal notification to Nobia Wax staff
 */

interface NotificationPayload {
  booking_id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  appointment_at: string
}

export async function POST(req: NextRequest) {
  try {
    const payload: NotificationPayload = await req.json()
    const { booking_id, customer_name, customer_email, appointment_at } = payload

    // ----------------------------------------------------------------
    // EMAIL — Resend
    // Uncomment and install `resend` package to activate:
    // ----------------------------------------------------------------
    // import { Resend } from 'resend'
    // const resend = new Resend(process.env.RESEND_API_KEY)
    //
    // await resend.emails.send({
    //   from: 'Nobia Wax <hello@nobiawax.com>',
    //   to: [customer_email],
    //   subject: 'Your Nobia Wax appointment is confirmed',
    //   html: buildConfirmationEmail({ customer_name, appointment_at, booking_id }),
    // })
    //
    // // Staff notification
    // await resend.emails.send({
    //   from: 'Nobia Wax Bookings <bookings@nobiawax.com>',
    //   to: ['owner@nobiawax.com'],
    //   subject: `New booking from ${customer_name}`,
    //   html: `<p>Booking ID: ${booking_id}<br/>Customer: ${customer_name}<br/>Time: ${appointment_at}</p>`,
    // })

    console.log('[notifications] Stub fired for booking:', booking_id, {
      customer_name,
      customer_email,
      appointment_at,
    })

    return NextResponse.json({ sent: true })
  } catch (e) {
    console.error('[notifications] Error:', e)
    // Don't propagate — notifications are non-critical
    return NextResponse.json({ sent: false }, { status: 200 })
  }
}

// ----------------------------------------------------------------
// Email template helper (stub)
// ----------------------------------------------------------------
function buildConfirmationEmail({
  customer_name,
  appointment_at,
  booking_id,
}: {
  customer_name: string
  appointment_at: string
  booking_id: string
}) {
  return `
    <div style="font-family: Georgia, serif; max-width: 520px; margin: 0 auto; color: #2C1A0E;">
      <h1 style="font-weight: 300; font-size: 32px;">Nobia Wax</h1>
      <p>Dear ${customer_name},</p>
      <p>Your appointment has been confirmed.</p>
      <p><strong>Date & Time:</strong> ${new Date(appointment_at).toLocaleString('en-GB')}</p>
      <p><strong>Reference:</strong> ${booking_id.slice(0, 8).toUpperCase()}</p>
      <p>Please arrive 5 minutes early. If you need to cancel or reschedule, do so at least 24 hours in advance.</p>
      <p>We look forward to seeing you.</p>
      <p>— The Nobia Wax Team</p>
    </div>
  `
}
