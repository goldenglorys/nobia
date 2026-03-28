/**
 * Business hours configuration.
 * Update this object to change open days and hours — no other files need editing.
 *
 * Days: 0 = Sunday, 1 = Monday, ..., 6 = Saturday
 * start / end are 24-hour integers (e.g. 10 = 10:00, 18 = 18:00)
 * Slots are generated on the hour and half-hour from `start` up to and including `end:00`.
 */
export const BUSINESS_HOURS: Record<number, { open: boolean; start?: number; end?: number }> = {
  0: { open: true,  start: 10, end: 18 }, // Sunday
  1: { open: false },                       // Monday
  2: { open: false },                       // Tuesday
  3: { open: true,  start: 10, end: 18 }, // Wednesday
  4: { open: false },                       // Thursday
  5: { open: false },                       // Friday
  6: { open: false },                       // Saturday
}

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function isDayOpen(dayOfWeek: number): boolean {
  return BUSINESS_HOURS[dayOfWeek]?.open === true
}

/** Returns all bookable time slots for a given day-of-week. */
export function getSlotsForDay(dayOfWeek: number): string[] {
  const cfg = BUSINESS_HOURS[dayOfWeek]
  if (!cfg?.open || cfg.start === undefined || cfg.end === undefined) return []

  const slots: string[] = []
  for (let h = cfg.start; h < cfg.end; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`)
    slots.push(`${String(h).padStart(2, '0')}:30`)
  }
  // Include the closing hour on the hour (e.g. 18:00)
  slots.push(`${String(cfg.end).padStart(2, '0')}:00`)
  return slots
}

/** Human-readable hours string for a day, e.g. "10:00 – 18:00". */
export function getHoursLabel(dayOfWeek: number): string {
  const cfg = BUSINESS_HOURS[dayOfWeek]
  if (!cfg?.open || cfg.start === undefined || cfg.end === undefined) return 'Closed'
  return `${String(cfg.start).padStart(2, '0')}:00 – ${String(cfg.end).padStart(2, '0')}:00`
}
