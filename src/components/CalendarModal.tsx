'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isBefore,
  startOfDay,
  addMonths,
  subMonths,
  getDay,
} from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import type { CartItem } from '@/lib/types'
import { isDayOpen, getSlotsForDay } from '@/lib/business-hours'

interface CalendarModalProps {
  open: boolean
  cart: CartItem[]
  selectedDate: Date | null
  selectedTime: string | null
  onSelectDate: (d: Date) => void
  onSelectTime: (t: string) => void
  onBack: () => void
  onContinue: () => void
}

export default function CalendarModal({
  open,
  cart,
  selectedDate,
  selectedTime,
  onSelectDate,
  onSelectTime,
  onBack,
  onContinue,
}: CalendarModalProps) {
  const [viewMonth, setViewMonth] = useState(() => new Date())
  const [blockedSlots, setBlockedSlots] = useState<Set<string>>(new Set())
  const today = startOfDay(new Date())

  const days = useMemo(() => {
    const start = startOfMonth(viewMonth)
    const end = endOfMonth(viewMonth)
    return eachDayOfInterval({ start, end })
  }, [viewMonth])

  const leadingBlanks = useMemo(() => {
    const dow = getDay(startOfMonth(viewMonth))
    return (dow + 6) % 7
  }, [viewMonth])

  // Fetch blocked slots whenever selected date changes
  useEffect(() => {
    if (!selectedDate) return
    const dateStr = format(selectedDate, 'yyyy-MM-dd')
    fetch(`/api/availability?date=${dateStr}`)
      .then((r) => r.json())
      .then(({ blocked }) => setBlockedSlots(new Set(blocked ?? [])))
      .catch(() => setBlockedSlots(new Set()))
  }, [selectedDate])

  const totalDuration = cart.reduce((sum, c) => sum + c.service.duration_minutes, 0)
  const canContinue = selectedDate !== null && selectedTime !== null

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
                <h2 className="font-serif text-2xl font-light text-espresso">Choose a Time</h2>
                <p className="font-sans text-xs text-espresso-muted/60">
                  Estimated duration: {totalDuration} mins
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {/* Month navigation */}
              <div className="flex items-center justify-between px-6 pt-5 pb-3">
                <button
                  onClick={() => setViewMonth((m) => subMonths(m, 1))}
                  disabled={
                    viewMonth.getMonth() === today.getMonth() &&
                    viewMonth.getFullYear() === today.getFullYear()
                  }
                  className="w-8 h-8 rounded-full border border-cream-border flex items-center justify-center text-espresso-muted hover:border-espresso hover:text-espresso disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <span className="font-serif text-xl font-light text-espresso">
                  {format(viewMonth, 'MMMM yyyy')}
                </span>
                <button
                  onClick={() => setViewMonth((m) => addMonths(m, 1))}
                  className="w-8 h-8 rounded-full border border-cream-border flex items-center justify-center text-espresso-muted hover:border-espresso hover:text-espresso transition-all"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </div>

              {/* Day-of-week headers */}
              <div className="grid grid-cols-7 px-4 mb-1">
                {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
                  <div key={d} className="text-center font-sans text-2xs tracking-wider uppercase text-espresso-muted/40 py-1">
                    {d}
                  </div>
                ))}
              </div>

              {/* Calendar grid */}
              <div className="grid grid-cols-7 px-4 gap-y-1 pb-4">
                {Array.from({ length: leadingBlanks }).map((_, i) => (
                  <div key={`blank-${i}`} />
                ))}
                {days.map((day) => {
                  const past = isBefore(day, today)
                  const closed = !isDayOpen(getDay(day))
                  const disabled = past || closed
                  const selected = selectedDate ? isSameDay(day, selectedDate) : false

                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => !disabled && onSelectDate(day)}
                      disabled={disabled}
                      className={`
                        aspect-square rounded-full flex items-center justify-center font-sans text-sm transition-all duration-150
                        ${selected ? 'bg-espresso text-cream-light' : ''}
                        ${!selected && !disabled ? 'hover:bg-cream-dark text-espresso' : ''}
                        ${disabled ? 'text-espresso-muted/25 cursor-not-allowed' : ''}
                      `}
                    >
                      {format(day, 'd')}
                    </button>
                  )
                })}
              </div>

              {/* Time slots */}
              {selectedDate && (
                <div className="px-6 pb-6">
                  <p className="font-sans text-xs tracking-wider uppercase text-espresso-muted/50 mb-3">
                    Available times — {format(selectedDate, 'EEEE, d MMMM')}
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {getSlotsForDay(getDay(selectedDate)).map((slot) => {
                      const taken = blockedSlots.has(slot)
                      const active = selectedTime === slot

                      return (
                        <button
                          key={slot}
                          onClick={() => !taken && onSelectTime(slot)}
                          disabled={taken}
                          className={`
                            py-2.5 rounded-lg font-sans text-sm border transition-all duration-150
                            ${active ? 'bg-espresso text-cream-light border-espresso' : ''}
                            ${!active && !taken ? 'border-cream-border text-espresso hover:border-espresso hover:bg-cream-dark/30' : ''}
                            ${taken ? 'border-cream-border text-espresso-muted/25 cursor-not-allowed line-through' : ''}
                          `}
                        >
                          {slot}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 pb-8 pt-4 border-t border-cream-border flex-shrink-0 bg-cream-light">
              <button
                onClick={onContinue}
                disabled={!canContinue}
                className={`
                  w-full py-3.5 rounded-xl font-sans text-sm font-medium tracking-wide transition-all duration-200
                  ${canContinue
                    ? 'bg-espresso text-cream-light hover:bg-espresso-light'
                    : 'bg-cream-dark text-espresso-muted/40 cursor-not-allowed'
                  }
                `}
              >
                {canContinue
                  ? `Continue — ${format(selectedDate!, 'EEE d MMM')} at ${selectedTime}`
                  : 'Select a date & time'}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
