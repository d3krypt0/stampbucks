import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getCafeFromRequest } from '@/lib/cafe-context'
import { validateAndConsumeStampToken } from '@/lib/tokens'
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

  const result = await validateAndConsumeStampToken(parsed.data.token, cafe.id, user.id)
  if (!result.valid) return NextResponse.json({ error: result.reason }, { status: 400 })

  const service = createServiceClient()
  const { data: card } = await service
    .from('loyalty_cards')
    .upsert({ customer_id: user.id, cafe_id: cafe.id }, { onConflict: 'customer_id,cafe_id' })
    .select()
    .single()

  if (!card) return NextResponse.json({ error: 'Failed to get loyalty card' }, { status: 500 })

  await service
    .from('loyalty_cards')
    .update({ stamp_count: card.stamp_count + 1, total_earned: card.total_earned + 1 })
    .eq('id', card.id)

  const newStampCount = card.stamp_count + 1
  return NextResponse.json({
    stampCount: newStampCount,
    stampsRequired: cafe.stamps_required,
    cardFull: newStampCount >= cafe.stamps_required,
  })
}
