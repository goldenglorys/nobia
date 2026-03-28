'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { CartItem, Policy, BookingStep, BookingDetails } from '@/lib/types'
import PolicyModal from './PolicyModal'
import CalendarModal from './CalendarModal'
import DetailsModal from './DetailsModal'
import CheckoutSummary from './CheckoutSummary'

interface BookingCartProps {
  cart: CartItem[]
  policies: Policy[]
  onRemove: (id: string) => void
}

export default function BookingCart({ cart, policies, onRemove }: BookingCartProps) {
  const [step, setStep] = useState<BookingStep>('browse')
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [details, setDetails] = useState<BookingDetails>({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    appointment_note: '',
  })

  const total = cart.reduce((sum, item) => sum + item.service.price, 0)
  const count = cart.length

  if (count === 0) return null

  const closeAll = () => setStep('browse')

  return (
    <>
      {/* Sticky bottom bar */}
      <AnimatePresence>
        {step === 'browse' && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 z-30 px-4 pb-5 pt-3 pointer-events-none"
          >
            <div className="max-w-2xl mx-auto pointer-events-auto">
              <div className="bg-espresso rounded-2xl px-5 py-4 shadow-warm-xl flex items-center gap-4">
                {/* Cart summary */}
                <div className="flex-1 min-w-0">
                  <p className="font-sans text-xs text-cream-dark/60 mb-0.5">
                    {count} {count === 1 ? 'service' : 'services'} selected
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {cart.slice(0, 2).map((item) => (
                      <span key={item.service.id} className="font-sans text-xs text-cream-light/80 truncate max-w-[120px]">
                        {item.service.name}
                      </span>
                    ))}
                    {count > 2 && (
                      <span className="font-sans text-xs text-cream-dark/50">+{count - 2} more</span>
                    )}
                  </div>
                </div>

                {/* Total */}
                <div className="text-right flex-shrink-0">
                  <p className="font-sans text-xs text-cream-dark/60">Total</p>
                  <p className="font-serif text-xl font-light text-cream-light">€{total.toFixed(2)}</p>
                </div>

                {/* CTA */}
                <button
                  onClick={() => setStep('policy')}
                  className="flex-shrink-0 px-6 py-2.5 bg-caramel text-cream-light font-sans text-sm font-medium rounded-xl hover:bg-caramel-light transition-colors duration-200"
                >
                  Book Now
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <PolicyModal open={step === 'policy'} policies={policies} onAgree={() => setStep('calendar')} onClose={closeAll} />

      <CalendarModal
        open={step === 'calendar'}
        cart={cart}
        selectedDate={selectedDate}
        selectedTime={selectedTime}
        onSelectDate={setSelectedDate}
        onSelectTime={setSelectedTime}
        onBack={() => setStep('policy')}
        onContinue={() => setStep('details')}
      />

      <DetailsModal
        open={step === 'details'}
        details={details}
        onChange={setDetails}
        onBack={() => setStep('calendar')}
        onContinue={() => setStep('summary')}
      />

      <CheckoutSummary
        open={step === 'summary'}
        cart={cart}
        total={total}
        selectedDate={selectedDate}
        selectedTime={selectedTime}
        details={details}
        policies={policies}
        onBack={() => setStep('details')}
        onRemove={onRemove}
        onConfirmed={() => setStep('confirmed')}
      />

      {/* Confirmed screen */}
      <AnimatePresence>
        {step === 'confirmed' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-cream flex flex-col items-center justify-center px-8 text-center"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 300, damping: 25 }}
              className="flex flex-col items-center"
            >
              <div className="w-16 h-16 rounded-full border-2 border-caramel flex items-center justify-center mb-8">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8B5E3C" strokeWidth="1.5">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <h2 className="font-serif text-4xl font-light text-espresso mb-3">You&apos;re booked.</h2>
              <p className="font-sans text-sm text-espresso-muted leading-relaxed max-w-xs mb-2">
                Your appointment request has been received. A confirmation will be sent to {details.customer_email}.
              </p>
              <p className="font-sans text-xs text-espresso-muted/50 mb-10">
                Our team will be in touch to confirm your appointment and arrange payment.
              </p>
              <button
                onClick={closeAll}
                className="px-8 py-3 border border-espresso/20 rounded-full font-sans text-sm tracking-[0.15em] uppercase text-espresso-light hover:bg-espresso hover:text-cream-light transition-all duration-300"
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
