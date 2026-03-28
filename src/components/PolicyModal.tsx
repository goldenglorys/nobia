'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Policy } from '@/lib/types'

interface PolicyModalProps {
  open: boolean
  policies: Policy[]
  onAgree: () => void
  onClose: () => void
}

const POLICY_ICONS: Record<string, React.ReactNode> = {
  cancellation: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" />
    </svg>
  ),
  rescheduling: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  ),
  refunds: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4" />
    </svg>
  ),
  general: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" />
    </svg>
  ),
}

export default function PolicyModal({ open, policies, onAgree, onClose }: PolicyModalProps) {
  const [agreed, setAgreed] = useState(false)

  const handleAgree = () => {
    if (!agreed) return
    setAgreed(false)
    onAgree()
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-espresso/30 modal-backdrop"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed bottom-0 left-0 right-0 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-full md:max-w-2xl z-50 max-h-[88vh] md:max-h-[82vh] flex flex-col rounded-t-3xl bg-cream-light shadow-warm-xl overflow-hidden"
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1 rounded-full bg-cream-deep/40" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-2 pb-5 border-b border-cream-border flex-shrink-0">
              <div>
                <p className="font-sans text-2xs tracking-ultra uppercase text-espresso-muted/50 mb-0.5">
                  Before you proceed
                </p>
                <h2 className="font-serif text-3xl font-light text-espresso">Our Policies</h2>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full border border-cream-border flex items-center justify-center text-espresso-muted hover:border-espresso hover:text-espresso transition-all"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Scrollable policy content */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <p className="font-sans text-sm text-espresso-muted leading-relaxed">
                By proceeding, you acknowledge and agree to the following terms. Please read carefully before confirming your appointment.
              </p>

              {policies.map((policy) => (
                <div key={policy.id} className="border border-cream-border rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2 text-espresso-muted">
                    {POLICY_ICONS[policy.type] ?? null}
                    <span className="font-sans text-2xs tracking-ultra uppercase">
                      {policy.title}
                    </span>
                  </div>
                  <p className="font-sans text-sm text-espresso-light leading-relaxed">
                    {policy.body}
                  </p>
                </div>
              ))}
            </div>

            {/* Footer: checkbox + CTA */}
            <div className="px-6 pb-8 pt-4 border-t border-cream-border flex-shrink-0 space-y-4 bg-cream-light">
              <label className="flex items-start gap-3 cursor-pointer group">
                <div className="mt-0.5 flex-shrink-0">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="w-4 h-4 rounded border-cream-border cursor-pointer"
                  />
                </div>
                <span className="font-sans text-sm text-espresso-muted leading-snug group-hover:text-espresso transition-colors">
                  I have read and agree to Nobia Wax&apos;s cancellation, rescheduling, and general booking policies.
                </span>
              </label>

              <button
                onClick={handleAgree}
                disabled={!agreed}
                className={`
                  w-full py-3.5 rounded-xl font-sans text-sm font-medium tracking-wide transition-all duration-200
                  ${agreed
                    ? 'bg-espresso text-cream-light hover:bg-espresso-light'
                    : 'bg-cream-dark text-espresso-muted/40 cursor-not-allowed'
                  }
                `}
              >
                I Agree — Choose a Time
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
