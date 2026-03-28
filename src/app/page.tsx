import { createServerClient } from '@/lib/supabase'
import type { Service, Policy } from '@/lib/types'
import Hero from '@/components/Hero'
import ServiceList from '@/components/ServiceList'
import Footer from '@/components/Footer'

async function getServices(): Promise<Service[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('is_active', true)
    .order('category')
    .order('sort_order')

  if (error) {
    console.error('Failed to fetch services:', error)
    return []
  }
  return data ?? []
}

async function getPolicies(): Promise<Policy[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('policies')
    .select('*')
    .order('sort_order')

  if (error) {
    console.error('Failed to fetch policies:', error)
    return []
  }
  return data ?? []
}

export const revalidate = 60 // ISR — revalidate every 60s

export default async function HomePage() {
  const [services, policies] = await Promise.all([getServices(), getPolicies()])

  return (
    <main className="relative min-h-screen bg-cream">
      <Hero />
      <ServiceList services={services} policies={policies} />
      <Footer />
    </main>
  )
}
