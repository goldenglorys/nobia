import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase'
import type { Service, Policy } from '@/lib/types'
import AdminDashboard from './AdminDashboard'

async function getAdminData() {
  const supabase = createAdminClient()

  const [{ data: bookings }, { data: services }, { data: policies }] = await Promise.all([
    supabase
      .from('bookings')
      .select('*')
      .order('appointment_at', { ascending: false })
      .limit(200),
    supabase.from('services').select('*').order('category').order('sort_order'),
    supabase.from('policies').select('*').order('sort_order'),
  ])

  return {
    bookings: bookings ?? [],
    services: (services ?? []) as Service[],
    policies: (policies ?? []) as Policy[],
  }
}

export default async function AdminPage() {
  const cookieStore = cookies()
  const session = cookieStore.get('admin_session')
  if (!session || session.value !== process.env.ADMIN_SECRET) {
    redirect('/admin/login')
  }

  const { bookings, services, policies } = await getAdminData()

  return <AdminDashboard initialBookings={bookings} initialServices={services} initialPolicies={policies} />
}
