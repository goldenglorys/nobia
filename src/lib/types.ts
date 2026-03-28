export type ServiceCategory = 'face' | 'body' | 'intimate' | 'packages'

export interface Service {
  id: string
  name: string
  description: string | null
  category: ServiceCategory
  duration: string
  duration_minutes: number
  price: number
  image_url: string | null
  is_active: boolean
  sort_order: number
}

export interface Policy {
  id: string
  type: 'cancellation' | 'rescheduling' | 'refunds' | 'general'
  title: string
  body: string
  sort_order: number
}

export interface CartItem {
  service: Service
}

export interface BookingDetails {
  customer_name: string
  customer_phone: string
  customer_email: string
  appointment_note: string
}

export interface Booking {
  id: string
  customer_name: string
  customer_phone: string
  customer_email: string
  appointment_note: string | null
  appointment_at: string
  service_ids: string[]
  total_price: number
  deposit_amount: number
  deposit_paid: boolean
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  policy_accepted: boolean
  created_at: string
}

export interface TimeSlot {
  id: string
  slot_date: string
  slot_time: string
  is_available: boolean
  booking_id: string | null
}

export type BookingStep = 'browse' | 'policy' | 'calendar' | 'details' | 'summary' | 'confirmed'
