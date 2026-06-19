import { NextRequest, NextResponse } from 'next/server'
import { getCafeFromRequest } from '@/lib/cafe-context'
import { createRedemptionToken, REDEMPTION_TOKEN_TTL_SECONDS } from '@/lib/tokens'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

export async function POST(request: NextRequest) {
  const cafe = await getCafeFromRequest()
  if (!cafe) return NextResponse.json({ error: 'Cafe not found' }, { status: 401 })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const service = createServiceClient()
  const { data: card } = await service
    .from('loyalty_cards')
    .select('*')
    .eq('customer_id', user.id)
    .eq('cafe_id', cafe.id)
    .single()

  if (!card) return NextResponse.json({ error: 'No loyalty card found' }, { status: 404 })
  if (card.stamp_count < cafe.stamps_required) {
    return NextResponse.json({ error: 'Card not full' }, { status: 400 })
  }

  const token = await createRedemptionToken(card.id)
  const qrUrl = `https://${cafe.slug}.${process.env.NEXT_PUBLIC_APP_DOMAIN}/redeem/${token}`

  return NextResponse.json({ token, qrUrl, expiresIn: REDEMPTION_TOKEN_TTL_SECONDS })
}
