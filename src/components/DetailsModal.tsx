'use client'

import { motion, AnimatePresence } from 'framer-motion'
import type { BookingDetails } from '@/lib/types'

interface DetailsModalProps {
  open: boolean
  details: BookingDetails
  onChange: (d: BookingDetails) => void
  onBack: () => void
  onContinue: () => void
}

const inputClass = `
  w-full px-4 py-3 rounded-xl border border-cream-border bg-cream font-sans text-sm text-espresso
  placeholder:text-espresso-muted/40 focus:outline-none focus:border-caramel/60 focus:bg-cream-light
  transition-all duration-150
`

export default function DetailsModal({ open, details, onChange, onBack, onContinue }: DetailsModalProps) {
  const update = (key: keyof BookingDetails) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ ...details, [key]: e.target.value })

  const isValid =
    details.customer_name.trim().length > 1 &&
    details.customer_phone.trim().length > 6 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.customer_email)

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
                  Almost there
                </p>
                <h2 className="font-serif text-2xl font-light text-espresso">Your Details</h2>
              </div>
            </div>

            {/* Form */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
              <p className="font-sans text-xs text-espresso-muted/60 leading-relaxed -mt-1">
                Your information is kept private and used only to manage your appointment.
              </p>

              {/* Name */}
              <div className="space-y-1.5">
                <label className="font-sans text-xs tracking-wider uppercase text-espresso-muted/60">
                  Full Name <span className="text-caramel">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-espresso-muted/40">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    value={details.customer_name}
                    onChange={update('customer_name')}
                    placeholder="Your full name"
                    className={`${inputClass} pl-10`}
                    autoComplete="name"
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-1.5">
                <label className="font-sans text-xs tracking-wider uppercase text-espresso-muted/60">
                  Phone Number <span className="text-caramel">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-espresso-muted/40">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="5" y="2" width="14" height="20" rx="2" />
                      <circle cx="12" cy="17" r="1" fill="currentColor" />
                    </svg>
                  </span>
                  <input
                    type="tel"
                    value={details.customer_phone}
                    onChange={update('customer_phone')}
                    placeholder="07700 123456"
                    className={`${inputClass} pl-10`}
                    autoComplete="tel"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="font-sans text-xs tracking-wider uppercase text-espresso-muted/60">
                  Email Address <span className="text-caramel">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-espresso-muted/40">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m2 7 10 7 10-7" />
                    </svg>
                  </span>
                  <input
                    type="email"
                    value={details.customer_email}
                    onChange={update('customer_email')}
                    placeholder="your@email.com"
                    className={`${inputClass} pl-10`}
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Note */}
              <div className="space-y-1.5">
                <label className="font-sans text-xs tracking-wider uppercase text-espresso-muted/60">
                  Appointment Note <span className="text-espresso-muted/30 normal-case text-2xs">(optional)</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-espresso-muted/40">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </span>
                  <textarea
                    value={details.appointment_note}
                    onChange={update('appointment_note')}
                    placeholder="Anything we should know? (skin sensitivities, preferences...)"
                    rows={3}
                    className={`${inputClass} pl-10 resize-none`}
                  />
                </div>
              </div>

              {/* Privacy note */}
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-caramel-pale/40 border border-caramel/10">
                <svg className="mt-0.5 flex-shrink-0 text-caramel" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 2l8 4v6c0 5-3.5 9.7-8 11C7.5 21.7 4 17 4 12V6l8-4z" />
                </svg>
                <p className="font-sans text-xs text-espresso-muted/70 leading-relaxed">
                  Your data is handled securely and never shared with third parties.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 pb-8 pt-4 border-t border-cream-border flex-shrink-0 bg-cream-light">
              <button
                onClick={onContinue}
                disabled={!isValid}
                className={`
                  w-full py-3.5 rounded-xl font-sans text-sm font-medium tracking-wide transition-all duration-200
                  ${isValid
                    ? 'bg-espresso text-cream-light hover:bg-espresso-light'
                    : 'bg-cream-dark text-espresso-muted/40 cursor-not-allowed'
                  }
                `}
              >
                Review Appointment
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
