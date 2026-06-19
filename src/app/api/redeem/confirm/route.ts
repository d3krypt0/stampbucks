import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getCafeFromRequest } from '@/lib/cafe-context'
import { validateAndConsumeRedemptionToken } from '@/lib/tokens'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

const schema = z.object({ token: z.string().uuid() })

export async function POST(request: NextRequest) {
  const cafe = await getCafeFromRequest()
  if (!cafe) return NextResponse.json({ error: 'Cafe not found' }, { status: 401 })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid token format' }, { status: 400 })

  const result = await validateAndConsumeRedemptionToken(parsed.data.token, cafe.id)
  if (!result.valid) return NextResponse.json({ error: result.reason }, { status: 400 })

  const service = createServiceClient()
  const { data: card } = await service
    .from('loyalty_cards')
    .select('stamp_count, total_redeemed')
    .eq('id', result.loyaltyCardId)
    .single()

  if (!card) return NextResponse.json({ error: 'Loyalty card not found' }, { status: 404 })

  await service
    .from('loyalty_cards')
    .update({ stamp_count: 0, total_redeemed: card.total_redeemed + 1 })
    .eq('id', result.loyaltyCardId)

  await service.from('redemptions').insert({
    loyalty_card_id: result.loyaltyCardId,
    redemption_token_id: result.redemptionTokenId,
    stamps_at_redemption: card.stamp_count,
    reward_name: result.rewardName ?? cafe.reward_name,
  })

  return NextResponse.json({ success: true, rewardName: result.rewardName ?? cafe.reward_name })
}
