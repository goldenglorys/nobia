'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import type { Service, Policy, CartItem, ServiceCategory } from '@/lib/types'
import ServiceCard from './ServiceCard'
import BookingCart from './BookingCart'

interface ServiceListProps {
  services: Service[]
  policies: Policy[]
}

const CATEGORIES: { key: ServiceCategory; label: string }[] = [
  { key: 'face', label: 'Face' },
  { key: 'body', label: 'Body' },
  { key: 'intimate', label: 'Intimate' },
  { key: 'packages', label: 'Packages' },
]

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
}

const cardReveal = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}

export default function ServiceList({ services, policies }: ServiceListProps) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [activeTab, setActiveTab] = useState<ServiceCategory>('face')
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({})

  const cartIds = new Set(cart.map((c) => c.service.id))

  const addToCart = (service: Service) => {
    setCart((prev) => [...prev, { service }])
  }

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((c) => c.service.id !== id))
  }

  const scrollToCategory = (key: ServiceCategory) => {
    setActiveTab(key)
    sectionRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const grouped = CATEGORIES.reduce<Record<ServiceCategory, Service[]>>(
    (acc, { key }) => {
      acc[key] = services.filter((s) => s.category === key)
      return acc
    },
    { face: [], body: [], intimate: [], packages: [] }
  )

  return (
    <section id="services" className="relative pb-40">
      {/* Section header */}
      <div className="px-6 pt-6 pb-4 text-center">
        <p className="font-sans text-2xs tracking-ultra uppercase text-espresso-muted/50 mb-2">
          What we offer
        </p>
        <h2 className="font-serif text-4xl md:text-5xl font-light text-espresso">
          Our Services
        </h2>
        <div className="mx-auto mt-4 mb-0 h-px w-16 bg-caramel-light" />
      </div>

      {/* Sticky category nav */}
      <div className="sticky top-0 z-20 bg-cream/90 backdrop-blur-sm border-b border-cream-border px-4">
        <div className="max-w-2xl mx-auto flex overflow-x-auto no-scrollbar">
          {CATEGORIES.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => scrollToCategory(key)}
              className={`
                relative flex-shrink-0 px-5 py-3.5 font-sans text-xs tracking-[0.18em] uppercase transition-colors duration-200
                ${activeTab === key ? 'text-espresso' : 'text-espresso-muted/60 hover:text-espresso-muted'}
              `}
            >
              {label}
              {activeTab === key && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-caramel"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Service sections */}
      <div className="max-w-2xl mx-auto px-4 pt-6 space-y-12">
        {CATEGORIES.map(({ key, label }) => {
          const items = grouped[key]
          if (!items.length) return null

          return (
            <div
              key={key}
              ref={(el) => { sectionRefs.current[key] = el }}
            >
              {/* Category heading */}
              <div className="flex items-center gap-3 mb-4">
                <h3 className="font-serif text-3xl font-light text-espresso">{label}</h3>
                <div className="flex-1 h-px bg-cream-border" />
                <span className="font-sans text-2xs tracking-wider uppercase text-espresso-muted/40">
                  {items.length} {items.length === 1 ? 'service' : 'services'}
                </span>
              </div>

              {/* Cards */}
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-60px' }}
                className="space-y-2.5"
              >
                {items.map((service) => (
                  <motion.div key={service.id} variants={cardReveal}>
                    <ServiceCard
                      service={service}
                      inCart={cartIds.has(service.id)}
                      onAdd={addToCart}
                      onRemove={removeFromCart}
                    />
                  </motion.div>
                ))}
              </motion.div>
            </div>
          )
        })}
      </div>

      {/* Booking cart (sticky bar + modal flow) */}
      <BookingCart cart={cart} policies={policies} onRemove={removeFromCart} />
    </section>
  )
}
