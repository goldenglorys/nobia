'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import type { CartItem, BookingDetails, Policy } from '@/lib/types'

interface CheckoutSummaryProps {
  open: boolean
  cart: CartItem[]
  total: number
  selectedDate: Date | null
  selectedTime: string | null
  details: BookingDetails
  policies: Policy[]
  onBack: () => void
  onRemove: (id: string) => void
  onConfirmed: () => void
}

export default function CheckoutSummary({
  open,
  cart,
  total,
  selectedDate,
  selectedTime,
  details,
  onBack,
  onRemove,
  onConfirmed,
}: CheckoutSummaryProps) {
  const [submitting, setSubmitting] = useState(false)
  const [discountCode, setDiscountCode] = useState('')
  const [showDiscount, setShowDiscount] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleConfirm = async () => {
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: details.customer_name,
          customer_phone: details.customer_phone,
          customer_email: details.customer_email,
          appointment_note: details.appointment_note,
          appointment_at: selectedDate && selectedTime
            ? `${format(selectedDate, 'yyyy-MM-dd')}T${selectedTime}:00`
            : null,
          service_ids: cart.map((c) => c.service.id),
          total_price: total,
          deposit_amount: 0,
          policy_accepted: true,
        }),
      })

      if (!res.ok) {
        const body = await res.json()
        throw new Error(body.error ?? 'Booking failed. Please try again.')
      }

      onConfirmed()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-espresso/30 modal-backdrop"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed bottom-0 left-0 right-0 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-full md:max-w-2xl z-50 max-h-[92vh] md:max-h-[86vh] flex flex-col rounded-t-3xl bg-cream-light shadow-warm-xl overflow-hidden"
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1 rounded-full bg-cream-deep/40" />
            </div>

            {/* Header */}
            <div className="flex items-center gap-3 px-6 pt-2 pb-4 border-b border-cream-border flex-shrink-0">
              <button
                onClick={onBack}
                className="w-8 h-8 rounded-full border border-cream-border flex items-center justify-center text-espresso-muted hover:border-espresso hover:text-espresso transition-all"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <div>
                <p className="font-sans text-2xs tracking-ultra uppercase text-espresso-muted/50 mb-0.5">
                  Almost done
                </p>
                <h2 className="font-serif text-2xl font-light text-espresso">Review & Confirm</h2>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Appointment details */}
              {selectedDate && selectedTime && (
                <div className="flex items-center gap-3 p-4 rounded-xl border border-cream-border bg-cream">
                  <div className="w-9 h-9 rounded-lg bg-caramel-pale flex items-center justify-center flex-shrink-0">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8B5E3C" strokeWidth="1.5">
                      <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-sans text-sm font-medium text-espresso">
                      {format(selectedDate, 'EEEE, d MMMM yyyy')}
                    </p>
                    <p className="font-sans text-xs text-espresso-muted">{selectedTime}</p>
                  </div>
                </div>
              )}

              {/* Customer info */}
              <div className="p-4 rounded-xl border border-cream-border bg-cream space-y-1">
                <p className="font-sans text-xs tracking-wider uppercase text-espresso-muted/50 mb-2">Your Details</p>
                <p className="font-sans text-sm text-espresso font-medium">{details.customer_name}</p>
                <p className="font-sans text-xs text-espresso-muted">{details.customer_phone}</p>
                <p className="font-sans text-xs text-espresso-muted">{details.customer_email}</p>
                {details.appointment_note && (
                  <p className="font-sans text-xs text-espresso-muted/70 italic mt-1">
                    &ldquo;{details.appointment_note}&rdquo;
                  </p>
                )}
              </div>

              {/* Services */}
              <div>
                <p className="font-sans text-xs tracking-wider uppercase text-espresso-muted/50 mb-2.5">Services</p>
                <div className="space-y-2">
                  {cart.map((item) => (
                    <div key={item.service.id} className="flex items-center justify-between py-2.5 border-b border-cream-border last:border-0">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => onRemove(item.service.id)}
                          className="w-6 h-6 rounded-full border border-cream-border flex items-center justify-center text-espresso-muted/50 hover:border-red-300 hover:text-red-400 transition-all"
                          aria-label={`Remove ${item.service.name}`}
                        >
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6L6 18M6 6l12 12" />
                          </svg>
                        </button>
                        <div>
                          <p className="font-sans text-sm text-espresso">{item.service.name}</p>
                          <p className="font-sans text-xs text-espresso-muted/60">{item.service.duration}</p>
                        </div>
                      </div>
                      <span className="font-sans text-sm text-espresso">€{item.service.price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Discount code */}
              <div>
                {!showDiscount ? (
                  <button
                    onClick={() => setShowDiscount(true)}
                    className="font-sans text-xs text-espresso-muted/60 hover:text-caramel transition-colors flex items-center gap-1.5"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    Add discount code
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={discountCode}
                      onChange={(e) => setDiscountCode(e.target.value)}
                      placeholder="Enter code"
                      className="flex-1 px-3 py-2 rounded-lg border border-cream-border bg-cream font-sans text-sm text-espresso placeholder:text-espresso-muted/30 focus:outline-none focus:border-caramel/60 transition-all"
                    />
                    <button className="px-4 py-2 border border-cream-border rounded-lg font-sans text-sm text-espresso-muted hover:border-espresso hover:text-espresso transition-all">
                      Apply
                    </button>
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="rounded-xl border border-cream-border bg-cream p-4 flex items-center justify-between">
                <div>
                  <span className="font-sans text-sm font-medium text-espresso">Total</span>
                  <p className="font-sans text-xs text-espresso-muted/60 mt-0.5">
                    Our team will contact you to arrange payment.
                  </p>
                </div>
                <span className="font-serif text-2xl font-light text-caramel">€{total.toFixed(2)}</span>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-100">
                  <p className="font-sans text-xs text-red-600">{error}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 pb-8 pt-4 border-t border-cream-border flex-shrink-0 bg-cream-light">
              <button
                onClick={handleConfirm}
                disabled={submitting}
                className="w-full py-3.5 rounded-xl font-sans text-sm font-medium tracking-wide bg-caramel text-cream-light hover:bg-caramel-light disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    Confirming...
                  </>
                ) : (
                  'Confirm Appointment'
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
