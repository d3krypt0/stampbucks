import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getCafeFromRequest } from '@/lib/cafe-context'
import { validateAndConsumeStampToken } from '@/lib/tokens'
import { createServiceClient } from '@/lib/supabase/service'

export default async function ScanPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const cafe = await getCafeFromRequest()
  if (!cafe) redirect('/card')

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/join?next=/scan/${token}`)

  const result = await validateAndConsumeStampToken(token, cafe.id, user.id)
  if (!result.valid) redirect(`/card?error=${encodeURIComponent(result.reason ?? 'Invalid token')}`)

  const service = createServiceClient()
  const { data: card } = await service
    .from('loyalty_cards')
    .upsert({ customer_id: user.id, cafe_id: cafe.id }, { onConflict: 'customer_id,cafe_id' })
    .select()
    .single()

  if (card) {
    const newCount = card.stamp_count + 1
    await service
      .from('loyalty_cards')
      .update({ stamp_count: newCount, total_earned: card.total_earned + 1 })
      .eq('id', card.id)

    if (newCount >= cafe.stamps_required) redirect('/card?full=1')
  }

  redirect('/card?stamped=1')
}
