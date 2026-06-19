import { headers } from 'next/headers'
import { createServiceClient } from '@/lib/supabase/service'
import type { Database } from '@/lib/supabase/types'

type Cafe = Database['public']['Tables']['cafes']['Row']

export async function getCafeFromRequest(): Promise<Cafe | null> {
  const slug = (await headers()).get('x-cafe-slug')
  if (!slug) return null

  const supabase = createServiceClient()
  const { data } = await supabase
    .from('cafes')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single()

  return data
}
