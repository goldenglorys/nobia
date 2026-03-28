'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'

const TYPEWRITER_TEXT = 'Welcome to Nobia Wax...'
const CHAR_DELAY = 60 // ms per character

export default function Hero() {
  const [displayed, setDisplayed] = useState('')
  const [cursorVisible, setCursorVisible] = useState(true)
  const [done, setDone] = useState(false)
  const indexRef = useRef(0)

  // Typewriter effect
  useEffect(() => {
    const interval = setInterval(() => {
      if (indexRef.current < TYPEWRITER_TEXT.length) {
        setDisplayed(TYPEWRITER_TEXT.slice(0, indexRef.current + 1))
        indexRef.current++
      } else {
        clearInterval(interval)
        setDone(true)
        // Stop cursor blinking after a pause
        setTimeout(() => setCursorVisible(false), 1800)
      }
    }, CHAR_DELAY)
    return () => clearInterval(interval)
  }, [])

  const scrollToServices = () => {
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="relative flex flex-col items-center justify-center min-h-[92vh] px-6 overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1920&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.13,
        }}
      />

      {/* Decorative rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[460px] h-[460px] rounded-full border border-caramel-light/30" />
        <div className="absolute w-[600px] h-[600px] rounded-full border border-cream-deep/25" />
        <div className="absolute w-[760px] h-[760px] rounded-full border border-cream-border/15" />
      </div>

      {/* Logo mark */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="mb-10 flex flex-col items-center"
      >
        {/* Logo */}
        <div className="w-30 h-30 rounded-full overflow-hidden border border-cream-deep/40 mb-2 relative">
          <Image src="/logo.png" alt="Nobia Wax" fill sizes="80px" className="object-cover" />
        </div>

        {/* Typewriter headline */}
        <h1 className="font-serif text-[2.6rem] sm:text-[3.6rem] md:text-[4.5rem] font-light leading-none text-espresso tracking-wide text-center">
          {displayed}
          {cursorVisible && (
            <span className="inline-block w-[2px] h-[0.85em] bg-caramel align-middle ml-1 animate-blink" />
          )}
        </h1>

        {/* Divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: done ? 1 : 0 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
          className="origin-left mt-6 mb-5 h-px w-24 bg-caramel-light"
        />

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: done ? 1 : 0, y: done ? 0 : 10 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="font-sans text-sm tracking-[0.2em] uppercase text-espresso-muted text-center"
        >
          Luxury Waxing Studio
        </motion.p>
      </motion.div>

      {/* Tag line */}
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: done ? 1 : 0, y: done ? 0 : 16 }}
        transition={{ duration: 0.7, delay: 0.45 }}
        className="max-w-sm text-center font-sans text-[0.93rem] leading-relaxed text-espresso-muted"
      >
        Precision waxing, unhurried care. Every treatment is a ritual — not a routine.
      </motion.p>

      {/* CTA */}
      <motion.button
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: done ? 1 : 0, y: done ? 0 : 16 }}
        transition={{ duration: 0.7, delay: 0.6 }}
        onClick={scrollToServices}
        className="mt-10 px-8 py-3 border border-espresso/20 rounded-full font-sans text-sm tracking-[0.15em] uppercase text-espresso-light hover:bg-espresso hover:text-cream-light transition-all duration-300"
      >
        View Services
      </motion.button>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: done ? 1 : 0 }}
        transition={{ duration: 1, delay: 1 }}
        className="absolute bottom-10 flex flex-col items-center gap-2"
      >
        <span className="text-2xs font-sans tracking-ultra uppercase text-espresso-muted/50">
          Scroll
        </span>
        <div className="w-px h-8 bg-gradient-to-b from-cream-deep/60 to-transparent" />
      </motion.div>
    </section>
  )
}
