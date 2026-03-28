'use client'

import { useState, useMemo, useTransition, useEffect } from 'react'
import Image from 'next/image'
import { format, isToday, parseISO, subDays, isWithinInterval, startOfDay, endOfDay, addDays } from 'date-fns'
import { isDayOpen, getSlotsForDay, getHoursLabel, DAY_NAMES, BUSINESS_HOURS } from '@/lib/business-hours'
import type { Booking, Service, Policy } from '@/lib/types'

// ─── Types ──────────────────────────────────────────────────────────────────

type StatusFilter = 'all' | 'pending' | 'confirmed' | 'cancelled' | 'completed'
type AdminTab = 'bookings' | 'revenue' | 'services' | 'policies' | 'availability'
type RevenueRange = '7d' | '30d' | 'all' | 'custom'

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-green-50 text-green-700 border-green-200',
  cancelled: 'bg-red-50 text-red-600 border-red-200',
  completed: 'bg-cream-dark text-espresso-muted border-cream-border',
}

const FILTER_TABS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'completed', label: 'Completed' },
]

const SERVICE_CATEGORIES = ['face', 'body', 'intimate', 'packages']

// Time slots for availability
function generateSlots() {
  const slots: string[] = []
  for (let h = 9; h < 19; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`)
    slots.push(`${String(h).padStart(2, '0')}:30`)
  }
  return slots.filter((s) => {
    const [hh, mm] = s.split(':').map(Number)
    return hh < 18 || (hh === 18 && mm === 0)
  })
}
const ALL_SLOTS = generateSlots()

// ─── Props ───────────────────────────────────────────────────────────────────

interface Props {
  initialBookings: Booking[]
  initialServices: Service[]
  initialPolicies: Policy[]
}

const blankService = (): Partial<Service> => ({
  name: '', description: '', category: 'face', duration: '', duration_minutes: 30,
  price: 0, image_url: '', is_active: true, sort_order: 0,
})

const blankPolicy = (): Partial<Policy> => ({
  type: 'cancellation', title: '', body: '', sort_order: 0,
})

// ─── Component ───────────────────────────────────────────────────────────────

export default function AdminDashboard({ initialBookings, initialServices, initialPolicies }: Props) {
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings')

  // ── Bookings
  const [bookings, setBookings] = useState<Booking[]>(initialBookings)
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [, setUpdating] = useState<string | null>(null)

  // ── Revenue
  const [revenueRange, setRevenueRange] = useState<RevenueRange>('30d')
  const [customFrom, setCustomFrom] = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'))
  const [customTo, setCustomTo] = useState(format(new Date(), 'yyyy-MM-dd'))

  // ── Services
  const [services, setServices] = useState<Service[]>(initialServices)
  const [editingService, setEditingService] = useState<Partial<Service> | null>(null)
  const [serviceFormOpen, setServiceFormOpen] = useState(false)
  const [serviceError, setServiceError] = useState<string | null>(null)
  const [serviceSaving, setServiceSaving] = useState(false)

  // ── Policies
  const [policies, setPolicies] = useState<Policy[]>(initialPolicies)
  const [editingPolicy, setEditingPolicy] = useState<Partial<Policy> | null>(null)
  const [policyFormOpen, setPolicyFormOpen] = useState(false)
  const [policyError, setPolicyError] = useState<string | null>(null)
  const [policySaving, setPolicySaving] = useState(false)

  // ── Availability
  const [availDay, setAvailDay] = useState(() => startOfDay(new Date()))
  const availDate = format(availDay, 'yyyy-MM-dd')
  const [slotsMap, setSlotsMap] = useState<Record<string, boolean>>({})
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [slotsSaving, setSlotsSaving] = useState<string | null>(null)

  const [logoutLoading, setLogoutLoading] = useState(false)

  // ── Derived: service map
  const serviceMap = useMemo(() => new Map(services.map((s) => [s.id, s])), [services])

  // ── Derived: filtered bookings
  const filtered = useMemo(
    () => (filter === 'all' ? bookings : bookings.filter((b) => b.status === filter)),
    [bookings, filter]
  )

  // ── Derived: booking stats
  const stats = useMemo(() => {
    const total = bookings.length
    const pending = bookings.filter((b) => b.status === 'pending').length
    const todayCount = bookings.filter((b) => b.appointment_at && isToday(parseISO(b.appointment_at))).length
    const revenue = bookings.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + (b.total_price ?? 0), 0)
    return { total, pending, todayCount, revenue }
  }, [bookings])

  // ── Derived: revenue rows
  const revenueRows = useMemo(() => {
    const now = new Date()
    return bookings
      .filter((b) => b.status !== 'cancelled' && b.appointment_at)
      .filter((b) => {
        if (revenueRange === 'all') return true
        const date = parseISO(b.appointment_at)
        if (revenueRange === '7d') return isWithinInterval(date, { start: subDays(now, 7), end: now })
        if (revenueRange === '30d') return isWithinInterval(date, { start: subDays(now, 30), end: now })
        if (revenueRange === 'custom') {
          return isWithinInterval(date, {
            start: startOfDay(parseISO(customFrom)),
            end: endOfDay(parseISO(customTo)),
          })
        }
        return true
      })
      .sort((a, b) => new Date(b.appointment_at).getTime() - new Date(a.appointment_at).getTime())
  }, [bookings, revenueRange, customFrom, customTo])

  const revenueTotal = revenueRows.reduce((s, b) => s + (b.total_price ?? 0), 0)
  const revenuePaid = revenueRows.filter((b) => b.deposit_paid).length
  const revenuePending = revenueRows.filter((b) => !b.deposit_paid).length

  // ── Bookings actions
  const updateStatus = (id: string, status: Booking['status']) => {
    setUpdating(id)
    startTransition(async () => {
      try {
        const res = await fetch(`/api/bookings/${id}`, {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        })
        if (res.ok) {
          const { booking } = await res.json()
          setBookings((prev) => prev.map((b) => (b.id === id ? booking : b)))
        }
      } finally { setUpdating(null) }
    })
  }

  const toggleDeposit = (id: string, current: boolean) => {
    startTransition(async () => {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deposit_paid: !current }),
      })
      if (res.ok) {
        const { booking } = await res.json()
        setBookings((prev) => prev.map((b) => (b.id === id ? booking : b)))
      }
    })
  }

  // ── Services actions
  const saveService = async () => {
    if (!editingService) return
    setServiceSaving(true); setServiceError(null)
    try {
      const isNew = !editingService.id
      const url = isNew ? '/api/admin/services' : `/api/admin/services/${editingService.id}`
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingService),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to save.')
      if (isNew) setServices((p) => [...p, data.service])
      else setServices((p) => p.map((s) => (s.id === data.service.id ? data.service : s)))
      setServiceFormOpen(false); setEditingService(null)
    } catch (e) {
      setServiceError(e instanceof Error ? e.message : 'Error')
    } finally { setServiceSaving(false) }
  }

  const deleteService = async (id: string) => {
    if (!confirm('Delete this service?')) return
    const res = await fetch(`/api/admin/services/${id}`, { method: 'DELETE' })
    if (res.ok) setServices((p) => p.filter((s) => s.id !== id))
  }

  const toggleServiceActive = async (svc: Service) => {
    const res = await fetch(`/api/admin/services/${svc.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !svc.is_active }),
    })
    if (res.ok) {
      const { service } = await res.json()
      setServices((p) => p.map((s) => (s.id === service.id ? service : s)))
    }
  }

  // ── Policies actions
  const savePolicy = async () => {
    if (!editingPolicy) return
    setPolicySaving(true); setPolicyError(null)
    try {
      const isNew = !editingPolicy.id
      const url = isNew ? '/api/admin/policies' : `/api/admin/policies/${editingPolicy.id}`
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isNew ? editingPolicy : { title: editingPolicy.title, type: editingPolicy.type, body: editingPolicy.body, sort_order: editingPolicy.sort_order }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to save.')
      if (isNew) setPolicies((p) => [...p, data.policy])
      else setPolicies((p) => p.map((x) => (x.id === data.policy.id ? data.policy : x)))
      setPolicyFormOpen(false); setEditingPolicy(null)
    } catch (e) {
      setPolicyError(e instanceof Error ? e.message : 'Error')
    } finally { setPolicySaving(false) }
  }

  const deletePolicy = async (id: string) => {
    if (!confirm('Delete this policy?')) return
    const res = await fetch(`/api/admin/policies/${id}`, { method: 'DELETE' })
    if (res.ok) setPolicies((p) => p.filter((x) => x.id !== id))
  }

  // ── Availability actions
  useEffect(() => {
    if (activeTab !== 'availability') return
    setSlotsLoading(true)
    fetch(`/api/admin/availability?date=${availDate}`)
      .then((r) => r.json())
      .then(({ slots }) => {
        const map: Record<string, boolean> = {}
        ;(slots ?? []).forEach((s: { slot_time: string; is_available: boolean }) => {
          map[s.slot_time.slice(0, 5)] = s.is_available
        })
        setSlotsMap(map)
      })
      .catch(() => setSlotsMap({}))
      .finally(() => setSlotsLoading(false))
  }, [availDate, activeTab])

  const toggleSlot = async (slot: string) => {
    const isBlocked = slotsMap[slot] === false
    setSlotsSaving(slot)
    try {
      if (isBlocked) {
        await fetch('/api/admin/availability', {
          method: 'DELETE', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slot_date: availDate, slot_time: slot }),
        })
        setSlotsMap((p) => { const n = { ...p }; delete n[slot]; return n })
      } else {
        await fetch('/api/admin/availability', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slot_date: availDate, slot_time: slot, is_available: false }),
        })
        setSlotsMap((p) => ({ ...p, [slot]: false }))
      }
    } finally { setSlotsSaving(null) }
  }

  const blockGroup = async (slots: string[]) => {
    for (const slot of slots) {
      await fetch('/api/admin/availability', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slot_date: availDate, slot_time: slot, is_available: false }),
      })
    }
    setSlotsMap((p) => { const n = { ...p }; slots.forEach((s) => { n[s] = false }); return n })
  }

  const freeGroup = async (slots: string[]) => {
    for (const slot of slots) {
      await fetch('/api/admin/availability', {
        method: 'DELETE', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slot_date: availDate, slot_time: slot }),
      })
    }
    setSlotsMap((p) => { const n = { ...p }; slots.forEach((s) => { delete n[s] }); return n })
  }

  const handleLogout = async () => {
    setLogoutLoading(true)
    await fetch('/api/admin/login', { method: 'DELETE' })
    window.location.href = '/admin/login'
  }

  // ── Helpers
  const inputCls = 'w-full px-3 py-2 rounded-lg border border-cream-border bg-cream font-sans text-sm text-espresso placeholder:text-espresso-muted/30 focus:outline-none focus:border-caramel/60 transition-all'
  const labelCls = 'font-sans text-2xs tracking-wider uppercase text-espresso-muted/60'

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-cream">
      {/* Top nav */}
      <header className="sticky top-0 z-20 bg-cream/95 backdrop-blur-sm border-b border-cream-border px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full overflow-hidden relative flex-shrink-0">
              <Image src="/logo.png" alt="Nobia Wax" fill sizes="32px" className="object-cover" />
            </div>
            <div>
              <span className="font-serif text-lg font-light text-espresso">Nobia Wax</span>
              <span className="font-sans text-xs text-espresso-muted/50 ml-2">/ Admin</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" className="font-sans text-xs text-espresso-muted hover:text-espresso transition-colors hidden sm:block">View site →</a>
            <button
              onClick={handleLogout}
              disabled={logoutLoading}
              className="px-4 py-1.5 border border-cream-border rounded-full font-sans text-xs text-espresso-muted hover:border-espresso hover:text-espresso transition-all disabled:opacity-50"
            >
              {logoutLoading ? 'Logging out...' : 'Log out'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Tab navigation */}
        <div className="flex gap-1 bg-cream-dark/40 rounded-xl p-1 mb-8 w-fit overflow-x-auto no-scrollbar">
          {([
            { key: 'bookings', label: 'Appointments' },
            { key: 'revenue', label: 'Revenue' },
            { key: 'services', label: 'Services' },
            { key: 'policies', label: 'Policies' },
            { key: 'availability', label: 'Availability' },
          ] as { key: AdminTab; label: string }[]).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-lg font-sans text-xs font-medium transition-all duration-150 ${activeTab === key ? 'bg-cream-light shadow-warm-sm text-espresso' : 'text-espresso-muted hover:text-espresso'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ─── BOOKINGS ─────────────────────────────────────────────────────── */}
        {activeTab === 'bookings' && (
          <>
            <div className="mb-8">
              <h1 className="font-serif text-4xl font-light text-espresso mb-1">Appointments</h1>
              <p className="font-sans text-sm text-espresso-muted">Manage bookings and client information.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              {[
                { label: 'Total Bookings', value: stats.total.toString() },
                { label: 'Pending', value: stats.pending.toString() },
                { label: "Today's", value: stats.todayCount.toString() },
                { label: 'Revenue', value: `€${stats.revenue.toFixed(0)}` },
              ].map(({ label, value }) => (
                <div key={label} className="bg-cream-light border border-cream-border rounded-xl p-4">
                  <p className="font-sans text-2xs tracking-wider uppercase text-espresso-muted/50 mb-1">{label}</p>
                  <p className="font-serif text-2xl font-light text-espresso">{value}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-1 bg-cream-dark/40 rounded-xl p-1 mb-6 overflow-x-auto no-scrollbar w-fit">
              {FILTER_TABS.map(({ key, label }) => {
                const count = key === 'all' ? bookings.length : bookings.filter((b) => b.status === key).length
                return (
                  <button key={key} onClick={() => setFilter(key)}
                    className={`flex-shrink-0 px-4 py-1.5 rounded-lg font-sans text-xs font-medium transition-all duration-150 ${filter === key ? 'bg-cream-light shadow-warm-sm text-espresso' : 'text-espresso-muted hover:text-espresso'}`}>
                    {label} <span className={`ml-1 ${filter === key ? 'text-espresso-muted' : 'text-espresso-muted/40'}`}>{count}</span>
                  </button>
                )
              })}
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-20 border border-cream-border rounded-2xl">
                <p className="font-serif text-2xl font-light text-espresso-muted/50">No appointments found.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filtered.map((booking) => {
                  const isExpanded = expandedId === booking.id
                  const serviceNames = (booking.service_ids ?? []).map((sid: string) => serviceMap.get(sid)?.name ?? 'Unknown')
                  return (
                    <div key={booking.id} className={`border rounded-2xl overflow-hidden transition-all duration-200 ${isExpanded ? 'border-caramel/30 bg-cream-light' : 'border-cream-border bg-cream-light hover:border-cream-deep'}`}>
                      <button onClick={() => setExpandedId(isExpanded ? null : booking.id)} className="w-full text-left">
                        <div className="flex items-center gap-3 px-5 py-4">
                          <div className="flex-shrink-0 w-14 text-center">
                            {booking.appointment_at ? (
                              <>
                                <p className="font-serif text-xl font-light text-espresso leading-none">{format(parseISO(booking.appointment_at), 'd')}</p>
                                <p className="font-sans text-2xs uppercase text-espresso-muted/50 tracking-wider">{format(parseISO(booking.appointment_at), 'MMM')}</p>
                              </>
                            ) : <p className="font-sans text-xs text-espresso-muted/40">—</p>}
                          </div>
                          <div className="w-px h-10 bg-cream-border flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="font-sans text-sm font-medium text-espresso truncate">{booking.customer_name}</p>
                            <p className="font-sans text-xs text-espresso-muted/60 truncate">
                              {serviceNames.slice(0, 2).join(', ')}{serviceNames.length > 2 && ` +${serviceNames.length - 2}`}
                            </p>
                          </div>
                          {booking.appointment_at && (
                            <div className="hidden sm:block flex-shrink-0 text-right">
                              <p className="font-sans text-sm text-espresso">{format(parseISO(booking.appointment_at), 'HH:mm')}</p>
                              <p className="font-sans text-xs text-espresso-muted/50">{isToday(parseISO(booking.appointment_at)) ? 'Today' : format(parseISO(booking.appointment_at), 'EEE')}</p>
                            </div>
                          )}
                          <div className="flex-shrink-0 text-right hidden sm:block">
                            <p className="font-sans text-sm font-medium text-espresso">€{(booking.total_price ?? 0).toFixed(2)}</p>
                            <p className={`font-sans text-2xs ${booking.deposit_paid ? 'text-green-600' : 'text-amber-600'}`}>{booking.deposit_paid ? 'Paid ✓' : 'Awaiting payment'}</p>
                          </div>
                          <span className={`flex-shrink-0 px-2.5 py-1 rounded-full border font-sans text-2xs font-medium capitalize ${STATUS_STYLES[booking.status] ?? ''}`}>{booking.status}</span>
                          <svg className={`flex-shrink-0 w-4 h-4 text-espresso-muted/40 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M19 9l-7 7-7-7" /></svg>
                        </div>
                      </button>
                      {isExpanded && (
                        <div className="border-t border-cream-border px-5 py-5 space-y-5">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                              <p className="font-sans text-2xs tracking-ultra uppercase text-espresso-muted/50 mb-1">Client</p>
                              <p className="font-sans text-sm text-espresso font-medium">{booking.customer_name}</p>
                              <a href={`tel:${booking.customer_phone}`} className="font-sans text-xs text-caramel hover:text-caramel-light transition-colors block">{booking.customer_phone}</a>
                              <a href={`mailto:${booking.customer_email}`} className="font-sans text-xs text-caramel hover:text-caramel-light transition-colors block">{booking.customer_email}</a>
                              {booking.appointment_note && <p className="font-sans text-xs text-espresso-muted/60 italic mt-2">&ldquo;{booking.appointment_note}&rdquo;</p>}
                            </div>
                            <div>
                              <p className="font-sans text-2xs tracking-ultra uppercase text-espresso-muted/50 mb-1">Services</p>
                              <div className="space-y-1">
                                {(booking.service_ids ?? []).map((sid: string) => {
                                  const svc = serviceMap.get(sid)
                                  return (
                                    <div key={sid} className="flex items-center justify-between gap-2">
                                      <p className="font-sans text-xs text-espresso">{svc?.name ?? sid}</p>
                                      {svc && <p className="font-sans text-xs text-espresso-muted">€{svc.price.toFixed(2)}</p>}
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                            <div>
                              <p className="font-sans text-2xs tracking-ultra uppercase text-espresso-muted/50 mb-1">Payment</p>
                              <div className="space-y-1.5">
                                <div className="flex justify-between">
                                  <span className="font-sans text-xs text-espresso-muted">Total</span>
                                  <span className="font-sans text-xs font-medium text-espresso">€{(booking.total_price ?? 0).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center pt-1">
                                  <span className="font-sans text-xs text-espresso-muted">Payment received?</span>
                                  <button
                                    onClick={() => toggleDeposit(booking.id, booking.deposit_paid)}
                                    disabled={isPending}
                                    className={`px-2.5 py-1 rounded-full border font-sans text-2xs font-medium transition-all ${booking.deposit_paid ? 'bg-green-50 text-green-700 border-green-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200' : 'bg-cream-dark text-espresso-muted border-cream-border hover:bg-green-50 hover:text-green-700 hover:border-green-200'}`}
                                  >
                                    {booking.deposit_paid ? 'Paid ✓' : 'Mark paid'}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2 pt-2 border-t border-cream-border">
                            <p className="font-sans text-2xs tracking-wider uppercase text-espresso-muted/50 self-center mr-2">Status:</p>
                            {(['pending', 'confirmed', 'cancelled', 'completed'] as const).map((s) => (
                              <button key={s} onClick={() => updateStatus(booking.id, s)} disabled={booking.status === s || isPending}
                                className={`px-3 py-1.5 rounded-lg border font-sans text-xs capitalize transition-all ${booking.status === s ? `${STATUS_STYLES[s]} font-medium` : 'border-cream-border text-espresso-muted hover:border-espresso hover:text-espresso disabled:opacity-40'}`}>
                                {s}
                              </button>
                            ))}
                            <div className="ml-auto font-sans text-2xs text-espresso-muted/40 self-center">
                              {booking.id.slice(0, 8).toUpperCase()}{booking.created_at && ` · ${format(parseISO(booking.created_at), 'd MMM yyyy')}`}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}

        {/* ─── REVENUE ──────────────────────────────────────────────────────── */}
        {activeTab === 'revenue' && (
          <>
            <div className="mb-6">
              <h1 className="font-serif text-4xl font-light text-espresso mb-1">Revenue</h1>
              <p className="font-sans text-sm text-espresso-muted">Track income and payment status across all bookings.</p>
            </div>

            {/* Range filter */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <div className="flex gap-1 bg-cream-dark/40 rounded-xl p-1">
                {([
                  { key: '7d', label: 'Last 7 days' },
                  { key: '30d', label: 'Last 30 days' },
                  { key: 'all', label: 'All time' },
                  { key: 'custom', label: 'Custom' },
                ] as { key: RevenueRange; label: string }[]).map(({ key, label }) => (
                  <button key={key} onClick={() => setRevenueRange(key)}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-lg font-sans text-xs font-medium transition-all ${revenueRange === key ? 'bg-cream-light shadow-warm-sm text-espresso' : 'text-espresso-muted hover:text-espresso'}`}>
                    {label}
                  </button>
                ))}
              </div>
              {revenueRange === 'custom' && (
                <div className="flex items-center gap-2">
                  <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-cream-border bg-cream font-sans text-xs text-espresso focus:outline-none focus:border-caramel/60 transition-all" />
                  <span className="font-sans text-xs text-espresso-muted/50">→</span>
                  <input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-cream-border bg-cream font-sans text-xs text-espresso focus:outline-none focus:border-caramel/60 transition-all" />
                </div>
              )}
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
              <div className="bg-cream-light border border-cream-border rounded-xl p-5">
                <p className="font-sans text-2xs tracking-wider uppercase text-espresso-muted/50 mb-1">Total Revenue</p>
                <p className="font-serif text-3xl font-light text-espresso">€{revenueTotal.toFixed(2)}</p>
                <p className="font-sans text-xs text-espresso-muted/50 mt-1">{revenueRows.length} bookings</p>
              </div>
              <div className="bg-caramel-pale/40 border border-caramel/30 rounded-xl p-5">
                <p className="font-sans text-2xs tracking-wider uppercase text-espresso-muted/50 mb-1">Paid</p>
                <p className="font-serif text-3xl font-light text-espresso">{revenuePaid}</p>
                <p className="font-sans text-xs text-espresso-muted/50 mt-1">payments confirmed</p>
              </div>
              <div className="bg-cream-dark border border-cream-deep/60 rounded-xl p-5">
                <p className="font-sans text-2xs tracking-wider uppercase text-espresso-muted/50 mb-1">Awaiting</p>
                <p className="font-serif text-3xl font-light text-espresso-muted">{revenuePending}</p>
                <p className="font-sans text-xs text-espresso-muted/50 mt-1">payments pending</p>
              </div>
            </div>

            {/* Revenue table */}
            {revenueRows.length === 0 ? (
              <div className="text-center py-20 border border-cream-border rounded-2xl">
                <p className="font-serif text-2xl font-light text-espresso-muted/50">No data for this period.</p>
              </div>
            ) : (
              <div className="rounded-2xl border border-cream-border overflow-hidden">
                {/* Table header */}
                <div className="grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-4 px-5 py-3 bg-cream-dark/30 border-b border-cream-border">
                  {['Date', 'Client', 'Services', 'Total', 'Payment'].map((h) => (
                    <p key={h} className="font-sans text-2xs tracking-wider uppercase text-espresso-muted/50">{h}</p>
                  ))}
                </div>

                {/* Table rows */}
                <div className="divide-y divide-cream-border">
                  {revenueRows.map((booking) => {
                    const serviceNames = (booking.service_ids ?? []).map((sid: string) => serviceMap.get(sid)?.name ?? '?')
                    return (
                      <div key={booking.id} className="grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-4 px-5 py-4 items-center hover:bg-cream-light/60 transition-colors">
                        <div>
                          <p className="font-sans text-sm text-espresso">{format(parseISO(booking.appointment_at), 'd MMM yyyy')}</p>
                          <p className="font-sans text-xs text-espresso-muted/50">{format(parseISO(booking.appointment_at), 'HH:mm')}</p>
                        </div>
                        <div>
                          <p className="font-sans text-sm text-espresso truncate">{booking.customer_name}</p>
                          <a href={`mailto:${booking.customer_email}`} className="font-sans text-xs text-caramel hover:text-caramel-light truncate block transition-colors">{booking.customer_email}</a>
                        </div>
                        <div>
                          <p className="font-sans text-xs text-espresso-muted truncate">
                            {serviceNames.slice(0, 2).join(', ')}{serviceNames.length > 2 ? ` +${serviceNames.length - 2}` : ''}
                          </p>
                          <span className={`inline-block mt-0.5 px-1.5 py-0.5 rounded font-sans text-2xs font-medium capitalize ${STATUS_STYLES[booking.status] ?? ''}`}>{booking.status}</span>
                        </div>
                        <p className="font-sans text-sm font-medium text-espresso text-right">€{(booking.total_price ?? 0).toFixed(2)}</p>
                        <button
                          onClick={() => toggleDeposit(booking.id, booking.deposit_paid)}
                          className={`px-2.5 py-1 rounded-full border font-sans text-2xs font-medium whitespace-nowrap transition-all ${booking.deposit_paid ? 'bg-green-50 text-green-700 border-green-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200' : 'bg-cream-dark text-espresso-muted border-cream-border hover:bg-green-50 hover:text-green-700 hover:border-green-200'}`}
                        >
                          {booking.deposit_paid ? 'Paid ✓' : 'Mark paid'}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {/* ─── SERVICES ─────────────────────────────────────────────────────── */}
        {activeTab === 'services' && (
          <>
            <div className="flex items-start justify-between mb-8">
              <div>
                <h1 className="font-serif text-4xl font-light text-espresso mb-1">Services</h1>
                <p className="font-sans text-sm text-espresso-muted">Add, edit or remove services from the menu.</p>
              </div>
              <button
                onClick={() => { setEditingService(blankService()); setServiceFormOpen(true); setServiceError(null) }}
                className="flex items-center gap-2 px-4 py-2 bg-espresso text-cream-light rounded-xl font-sans text-sm hover:bg-espresso-light transition-all"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
                Add service
              </button>
            </div>

            {serviceFormOpen && editingService && (
              <div className="mb-6 border border-caramel/30 rounded-2xl p-6 bg-cream-light space-y-4">
                <h3 className="font-serif text-xl font-light text-espresso">{editingService.id ? 'Edit Service' : 'New Service'}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className={labelCls}>Name *</label>
                    <input className={inputCls} value={editingService.name ?? ''} onChange={(e) => setEditingService((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. Brazilian" />
                  </div>
                  <div className="space-y-1">
                    <label className={labelCls}>Category *</label>
                    <select className={inputCls} value={editingService.category ?? 'face'} onChange={(e) => setEditingService((p) => ({ ...p, category: e.target.value as Service['category'] }))}>
                      {SERVICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className={labelCls}>Duration label *</label>
                    <input className={inputCls} value={editingService.duration ?? ''} onChange={(e) => setEditingService((p) => ({ ...p, duration: e.target.value }))} placeholder="e.g. 30 mins" />
                  </div>
                  <div className="space-y-1">
                    <label className={labelCls}>Duration (mins) *</label>
                    <input type="number" className={inputCls} value={editingService.duration_minutes ?? 30} onChange={(e) => setEditingService((p) => ({ ...p, duration_minutes: Number(e.target.value) }))} />
                  </div>
                  <div className="space-y-1">
                    <label className={labelCls}>Price (€) *</label>
                    <input type="number" step="0.01" className={inputCls} value={editingService.price ?? 0} onChange={(e) => setEditingService((p) => ({ ...p, price: Number(e.target.value) }))} />
                  </div>
                  <div className="space-y-1">
                    <label className={labelCls}>Sort order</label>
                    <input type="number" className={inputCls} value={editingService.sort_order ?? 0} onChange={(e) => setEditingService((p) => ({ ...p, sort_order: Number(e.target.value) }))} />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className={labelCls}>Description</label>
                    <textarea className={`${inputCls} resize-none`} rows={2} value={editingService.description ?? ''} onChange={(e) => setEditingService((p) => ({ ...p, description: e.target.value }))} />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className={labelCls}>Image URL</label>
                    <input className={inputCls} value={editingService.image_url ?? ''} onChange={(e) => setEditingService((p) => ({ ...p, image_url: e.target.value }))} placeholder="https://..." />
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="svc-active" checked={editingService.is_active ?? true} onChange={(e) => setEditingService((p) => ({ ...p, is_active: e.target.checked }))} className="w-4 h-4" />
                    <label htmlFor="svc-active" className={labelCls}>Active (visible on site)</label>
                  </div>
                </div>
                {serviceError && <p className="font-sans text-xs text-red-600">{serviceError}</p>}
                <div className="flex gap-2 pt-2">
                  <button onClick={saveService} disabled={serviceSaving} className="px-5 py-2 bg-espresso text-cream-light rounded-xl font-sans text-sm hover:bg-espresso-light disabled:opacity-50 transition-all">
                    {serviceSaving ? 'Saving...' : 'Save'}
                  </button>
                  <button onClick={() => { setServiceFormOpen(false); setEditingService(null) }} className="px-5 py-2 border border-cream-border rounded-xl font-sans text-sm text-espresso-muted hover:border-espresso hover:text-espresso transition-all">
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {SERVICE_CATEGORIES.map((cat) => {
              const catServices = services.filter((s) => s.category === cat)
              if (!catServices.length) return null
              return (
                <div key={cat} className="mb-8">
                  <p className="font-sans text-2xs tracking-ultra uppercase text-espresso-muted/50 mb-3">{cat}</p>
                  <div className="space-y-2">
                    {catServices.map((svc) => (
                      <div key={svc.id} className="flex items-center gap-4 px-5 py-3.5 border border-cream-border rounded-xl bg-cream-light hover:border-cream-deep transition-all">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-sans text-sm font-medium text-espresso">{svc.name}</p>
                            {!svc.is_active && <span className="px-1.5 py-0.5 rounded bg-cream-dark font-sans text-2xs text-espresso-muted/50">Hidden</span>}
                          </div>
                          <p className="font-sans text-xs text-espresso-muted/60">{svc.duration} · €{svc.price.toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button onClick={() => toggleServiceActive(svc)} className="px-2.5 py-1 border border-cream-border rounded-lg font-sans text-2xs text-espresso-muted hover:border-espresso hover:text-espresso transition-all">
                            {svc.is_active ? 'Hide' : 'Show'}
                          </button>
                          <button onClick={() => { setEditingService({ ...svc }); setServiceFormOpen(true); setServiceError(null) }} className="px-2.5 py-1 border border-cream-border rounded-lg font-sans text-2xs text-espresso-muted hover:border-espresso hover:text-espresso transition-all">
                            Edit
                          </button>
                          <button onClick={() => deleteService(svc.id)} className="px-2.5 py-1 border border-red-200 rounded-lg font-sans text-2xs text-red-400 hover:bg-red-50 transition-all">
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </>
        )}

        {/* ─── POLICIES ─────────────────────────────────────────────────────── */}
        {activeTab === 'policies' && (
          <>
            <div className="flex items-start justify-between mb-8">
              <div>
                <h1 className="font-serif text-4xl font-light text-espresso mb-1">Policies</h1>
                <p className="font-sans text-sm text-espresso-muted">Manage booking policies shown to clients.</p>
              </div>
              <button
                onClick={() => { setEditingPolicy(blankPolicy()); setPolicyFormOpen(true); setPolicyError(null) }}
                className="flex items-center gap-2 px-4 py-2 bg-espresso text-cream-light rounded-xl font-sans text-sm hover:bg-espresso-light transition-all"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
                Add policy
              </button>
            </div>

            {policyFormOpen && editingPolicy && (
              <div className="mb-6 border border-caramel/30 rounded-2xl p-6 bg-cream-light space-y-4">
                <h3 className="font-serif text-xl font-light text-espresso">{editingPolicy.id ? 'Edit Policy' : 'New Policy'}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className={labelCls}>Type *</label>
                    <select className={inputCls} value={editingPolicy.type ?? 'cancellation'} onChange={(e) => setEditingPolicy((p) => ({ ...p, type: e.target.value as Policy['type'] }))}>
                      {['cancellation', 'rescheduling', 'refunds', 'general'].map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className={labelCls}>Title *</label>
                    <input className={inputCls} value={editingPolicy.title ?? ''} onChange={(e) => setEditingPolicy((p) => ({ ...p, title: e.target.value }))} placeholder="e.g. Cancellation" />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className={labelCls}>Policy body *</label>
                    <textarea className={`${inputCls} resize-none`} rows={5} value={editingPolicy.body ?? ''} onChange={(e) => setEditingPolicy((p) => ({ ...p, body: e.target.value }))} />
                  </div>
                  <div className="space-y-1">
                    <label className={labelCls}>Sort order</label>
                    <input type="number" className={inputCls} value={editingPolicy.sort_order ?? 0} onChange={(e) => setEditingPolicy((p) => ({ ...p, sort_order: Number(e.target.value) }))} />
                  </div>
                </div>
                {policyError && <p className="font-sans text-xs text-red-600">{policyError}</p>}
                <div className="flex gap-2 pt-2">
                  <button onClick={savePolicy} disabled={policySaving} className="px-5 py-2 bg-espresso text-cream-light rounded-xl font-sans text-sm hover:bg-espresso-light disabled:opacity-50 transition-all">
                    {policySaving ? 'Saving...' : 'Save'}
                  </button>
                  <button onClick={() => { setPolicyFormOpen(false); setEditingPolicy(null) }} className="px-5 py-2 border border-cream-border rounded-xl font-sans text-sm text-espresso-muted hover:border-espresso hover:text-espresso transition-all">
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {policies.length === 0 && (
                <div className="text-center py-20 border border-cream-border rounded-2xl">
                  <p className="font-serif text-2xl font-light text-espresso-muted/50">No policies yet.</p>
                </div>
              )}
              {policies.map((policy) => (
                <div key={policy.id} className="border border-cream-border rounded-2xl p-5 bg-cream-light hover:border-cream-deep transition-all">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-sans text-2xs tracking-ultra uppercase text-espresso-muted/50 bg-cream-dark px-2 py-0.5 rounded">{policy.type}</span>
                        <p className="font-sans text-sm font-medium text-espresso">{policy.title}</p>
                      </div>
                      <p className="font-sans text-sm text-espresso-muted leading-relaxed line-clamp-3 whitespace-pre-line">{policy.body}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button onClick={() => { setEditingPolicy({ ...policy }); setPolicyFormOpen(true); setPolicyError(null) }} className="px-2.5 py-1 border border-cream-border rounded-lg font-sans text-2xs text-espresso-muted hover:border-espresso hover:text-espresso transition-all">
                        Edit
                      </button>
                      <button onClick={() => deletePolicy(policy.id)} className="px-2.5 py-1 border border-red-200 rounded-lg font-sans text-2xs text-red-400 hover:bg-red-50 transition-all">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ─── AVAILABILITY ─────────────────────────────────────────────────── */}
        {activeTab === 'availability' && (() => {
          const dow = availDay.getDay()
          const dayOpen = isDayOpen(dow)
          const daySlots = getSlotsForDay(dow)
          const slotGroups = [
            { label: 'Morning',   slots: daySlots.filter(s => parseInt(s) < 12) },
            { label: 'Afternoon', slots: daySlots.filter(s => parseInt(s) >= 12 && parseInt(s) < 15) },
            { label: 'Evening',   slots: daySlots.filter(s => parseInt(s) >= 15) },
          ].filter(g => g.slots.length > 0)
          const today = startOfDay(new Date())

          return (
            <>
              <div className="mb-6">
                <h1 className="font-serif text-4xl font-light text-espresso mb-1">Availability</h1>
                <p className="font-sans text-sm text-espresso-muted">Block or open time slots for a specific day.</p>
              </div>

              {/* Hours reference */}
              <div className="flex flex-wrap gap-2 mb-6">
                {Object.entries(BUSINESS_HOURS).map(([d, cfg]) => (
                  <span key={d} className={`px-3 py-1 rounded-full font-sans text-xs border ${cfg.open ? 'border-green-200 text-green-700 bg-green-50' : 'border-cream-border text-espresso-muted/50 bg-cream'}`}>
                    {DAY_NAMES[Number(d)].slice(0, 3)}: {cfg.open && cfg.start !== undefined && cfg.end !== undefined ? `${String(cfg.start).padStart(2,'0')}:00–${String(cfg.end).padStart(2,'0')}:00` : 'Closed'}
                  </span>
                ))}
              </div>

              {/* Day navigator */}
              <div className="flex items-center gap-4 mb-8">
                <button
                  onClick={() => setAvailDay(d => subDays(d, 1))}
                  disabled={availDay <= today}
                  className="w-9 h-9 rounded-full border border-cream-border flex items-center justify-center text-espresso-muted hover:border-espresso hover:text-espresso disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
                </button>

                <div className="flex-1 text-center">
                  <p className="font-serif text-2xl font-light text-espresso">{format(availDay, 'EEEE')}</p>
                  <p className="font-sans text-sm text-espresso-muted/60">{format(availDay, 'd MMMM yyyy')}{isToday(availDay) && <span className="ml-2 px-1.5 py-0.5 rounded bg-caramel/10 text-caramel text-xs">Today</span>}</p>
                  <p className={`font-sans text-xs mt-1 ${dayOpen ? 'text-green-600' : 'text-espresso-muted/40'}`}>
                    {getHoursLabel(dow)}
                  </p>
                </div>

                <button
                  onClick={() => setAvailDay(d => addDays(d, 1))}
                  className="w-9 h-9 rounded-full border border-cream-border flex items-center justify-center text-espresso-muted hover:border-espresso hover:text-espresso transition-all"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
                </button>
              </div>

              {!dayOpen ? (
                <div className="text-center py-16 border border-cream-border rounded-2xl">
                  <p className="font-serif text-2xl font-light text-espresso-muted/50">Studio closed</p>
                  <p className="font-sans text-sm text-espresso-muted/40 mt-2">{DAY_NAMES[dow]}s are not open for bookings.</p>
                </div>
              ) : slotsLoading ? (
                <div className="py-12 text-center">
                  <p className="font-sans text-sm text-espresso-muted/60">Loading...</p>
                </div>
              ) : (
                <>
                  {/* Quick actions */}
                  <div className="flex gap-2 mb-6">
                    <button onClick={() => blockGroup(daySlots)} className="px-4 py-2 border border-red-200 text-red-500 rounded-xl font-sans text-xs hover:bg-red-50 transition-all">
                      Block entire day
                    </button>
                    <button onClick={() => freeGroup(daySlots)} className="px-4 py-2 border border-green-200 text-green-600 rounded-xl font-sans text-xs hover:bg-green-50 transition-all">
                      Open entire day
                    </button>
                  </div>

                  <div className="space-y-6">
                    {slotGroups.map(({ label, slots }) => {
                      const blockedCount = slots.filter((s) => slotsMap[s] === false).length
                      const allBlocked = blockedCount === slots.length
                      const noneBlocked = blockedCount === 0

                      return (
                        <div key={label} className="border border-cream-border rounded-2xl overflow-hidden">
                          <div className="flex items-center justify-between px-5 py-3 bg-cream-dark/20 border-b border-cream-border">
                            <div className="flex items-center gap-3">
                              <p className="font-sans text-xs font-medium text-espresso uppercase tracking-wider">{label}</p>
                              {blockedCount > 0 ? (
                                <span className="font-sans text-2xs text-red-500/80">{blockedCount}/{slots.length} blocked</span>
                              ) : (
                                <span className="font-sans text-2xs text-green-600/60">All available</span>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => blockGroup(slots)} disabled={allBlocked}
                                className="px-2.5 py-1 text-2xs font-sans border border-red-200 text-red-400 rounded-lg hover:bg-red-50 disabled:opacity-30 transition-all">
                                Block all
                              </button>
                              <button onClick={() => freeGroup(slots)} disabled={noneBlocked}
                                className="px-2.5 py-1 text-2xs font-sans border border-green-200 text-green-600 rounded-lg hover:bg-green-50 disabled:opacity-30 transition-all">
                                Free all
                              </button>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2 p-4">
                            {slots.map((slot) => {
                              const isBlocked = slotsMap[slot] === false
                              const isSaving = slotsSaving === slot
                              return (
                                <button key={slot} onClick={() => toggleSlot(slot)} disabled={isSaving}
                                  className={`
                                    px-3 py-1.5 rounded-full font-sans text-xs border transition-all duration-150 select-none
                                    ${isBlocked ? 'bg-red-50 border-red-200 text-red-500 line-through' : 'bg-cream border-cream-border text-espresso hover:border-espresso hover:bg-cream-dark/40'}
                                    ${isSaving ? 'opacity-40 cursor-wait' : 'cursor-pointer'}
                                  `}
                                >
                                  {slot}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <p className="font-sans text-xs text-espresso-muted/40 mt-5">
                    Click a slot to toggle it. Changes save instantly.
                  </p>
                </>
              )}
            </>
          )
        })()}
      </main>
    </div>
  )
}
