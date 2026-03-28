'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import type { Service } from '@/lib/types'

interface ServiceCardProps {
  service: Service
  inCart: boolean
  onAdd: (service: Service) => void
  onRemove: (id: string) => void
}

const CATEGORY_COLORS: Record<string, string> = {
  face: '#E8D5BE',
  body: '#DDD0BC',
  intimate: '#E4D6C6',
  packages: '#D8C9B5',
}

export default function ServiceCard({ service, inCart, onAdd, onRemove }: ServiceCardProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [descOpen, setDescOpen] = useState(false)

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (inCart) onRemove(service.id)
    else onAdd(service)
  }

  return (
    <>
      <motion.div
        layout
        className={`
          group flex items-center gap-4 p-3 rounded-xl border transition-all duration-200
          ${inCart
            ? 'border-caramel/40 bg-caramel-pale/40'
            : 'border-cream-border bg-cream-light hover:border-cream-deep hover:bg-cream-light/80'
          }
        `}
      >
        {/* Thumbnail — click to enlarge */}
        <button
          onClick={() => service.image_url && setLightboxOpen(true)}
          className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden relative group/img ${service.image_url ? 'cursor-zoom-in' : 'cursor-default'}`}
          style={{ background: CATEGORY_COLORS[service.category] ?? '#E8D5BE' }}
          aria-label={service.image_url ? `View ${service.name} image` : undefined}
        >
          {service.image_url ? (
            <>
              <Image src={service.image_url} alt={service.name} fill sizes="56px" className="object-cover transition-transform duration-300 group-hover/img:scale-110" />
              <div className="absolute inset-0 bg-espresso/0 group-hover/img:bg-espresso/20 transition-colors flex items-center justify-center">
                <svg className="opacity-0 group-hover/img:opacity-100 transition-opacity" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                </svg>
              </div>
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9B7E65" strokeWidth="1.2">
                <path d="M12 3c-1.5 3-3 4.5-3 7a3 3 0 0 0 6 0c0-2.5-1.5-4-3-7z" />
                <path d="M9 14c-2 1-3 2.5-3 4h12c0-1.5-1-3-3-4" />
              </svg>
            </div>
          )}
        </button>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="font-sans text-[0.88rem] font-medium text-espresso truncate">{service.name}</p>
          {service.description && (
            <button
              onClick={() => setDescOpen(true)}
              className="text-left w-full group/desc"
              aria-label="Read full description"
            >
              <p className="font-sans text-xs text-espresso-muted leading-snug mt-0.5 line-clamp-1 group-hover/desc:text-espresso-light transition-colors">
                {service.description}
              </p>
            </button>
          )}
          <div className="flex items-center gap-2 mt-1.5">
            <span className="font-sans text-2xs tracking-wide uppercase text-espresso-muted/60">{service.duration}</span>
          </div>
        </div>

        {/* Price + Toggle */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="font-sans text-sm font-medium text-espresso">€{service.price.toFixed(2)}</span>
          <button
            onClick={handleToggle}
            aria-label={inCart ? `Remove ${service.name}` : `Add ${service.name}`}
            className={`
              w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-200
              ${inCart
                ? 'bg-caramel border-caramel text-cream-light hover:bg-caramel-light hover:border-caramel-light'
                : 'border-cream-deep text-espresso-muted hover:border-espresso hover:text-espresso hover:bg-cream-dark/40'
              }
            `}
          >
            {inCart ? (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5" /></svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
            )}
          </button>
        </div>
      </motion.div>

      {/* ── Image lightbox ─────────────────────────────────────────── */}
      <AnimatePresence>
        {lightboxOpen && service.image_url && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxOpen(false)}
              className="fixed inset-0 z-[60] bg-espresso/70 modal-backdrop cursor-zoom-out"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              className="fixed inset-0 z-[61] flex items-center justify-center p-6 pointer-events-none"
            >
              <div className="relative w-full max-w-lg rounded-2xl overflow-hidden shadow-warm-xl pointer-events-auto">
                <div className="relative aspect-[4/3] w-full">
                  <Image src={service.image_url} alt={service.name} fill sizes="(max-width: 768px) 100vw, 512px" className="object-cover" />
                </div>
                <div className="bg-cream-light px-5 py-4 flex items-center justify-between">
                  <div>
                    <p className="font-serif text-xl font-light text-espresso">{service.name}</p>
                    <p className="font-sans text-xs text-espresso-muted/60">{service.duration}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-sans text-sm font-medium text-espresso">€{service.price.toFixed(2)}</span>
                    <button
                      onClick={() => { if (inCart) onRemove(service.id); else onAdd(service); setLightboxOpen(false) }}
                      className={`px-4 py-2 rounded-xl font-sans text-sm font-medium transition-all ${inCart ? 'bg-caramel text-cream-light hover:bg-caramel-light' : 'bg-espresso text-cream-light hover:bg-espresso-light'}`}
                    >
                      {inCart ? 'Remove' : 'Add'}
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => setLightboxOpen(false)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-espresso/50 flex items-center justify-center text-cream-light hover:bg-espresso transition-colors"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Description expand modal ───────────────────────────────── */}
      <AnimatePresence>
        {descOpen && service.description && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDescOpen(false)}
              className="fixed inset-0 z-[60] bg-espresso/40 modal-backdrop"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="fixed bottom-0 left-0 right-0 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-full md:max-w-2xl z-[61] rounded-t-3xl bg-cream-light shadow-warm-xl overflow-hidden"
            >
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 rounded-full bg-cream-deep/40" />
              </div>
              {service.image_url && (
                <div className="relative h-44 w-full">
                  <Image src={service.image_url} alt={service.name} fill sizes="100vw" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-cream-light/80" />
                </div>
              )}
              <div className="px-6 pt-4 pb-8">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <p className="font-sans text-2xs tracking-ultra uppercase text-espresso-muted/50 mb-1">{service.category}</p>
                    <h3 className="font-serif text-2xl font-light text-espresso">{service.name}</h3>
                  </div>
                  <button
                    onClick={() => setDescOpen(false)}
                    className="mt-1 w-8 h-8 rounded-full border border-cream-border flex items-center justify-center text-espresso-muted hover:border-espresso hover:text-espresso transition-all flex-shrink-0"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
                  </button>
                </div>
                <p className="font-sans text-sm text-espresso-muted leading-relaxed mb-5">{service.description}</p>
                <div className="flex items-center justify-between pt-4 border-t border-cream-border">
                  <div className="flex items-center gap-3">
                    <span className="font-sans text-xs text-espresso-muted/60 uppercase tracking-wider">{service.duration}</span>
                    <span className="font-sans text-base font-medium text-espresso">€{service.price.toFixed(2)}</span>
                  </div>
                  <button
                    onClick={() => { if (inCart) onRemove(service.id); else onAdd(service); setDescOpen(false) }}
                    className={`px-5 py-2.5 rounded-xl font-sans text-sm font-medium transition-all ${inCart ? 'bg-caramel text-cream-light hover:bg-caramel-light' : 'bg-espresso text-cream-light hover:bg-espresso-light'}`}
                  >
                    {inCart ? 'Remove from booking' : 'Add to booking'}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
