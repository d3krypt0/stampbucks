import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getCafeFromRequest } from '@/lib/cafe-context'
import { createStampToken, STAMP_TOKEN_TTL_SECONDS } from '@/lib/tokens'
import { verifyPin } from '@/lib/pin'

const schema = z.object({ pin: z.string().length(4).regex(/^\d{4}$/) })

export async function POST(request: NextRequest) {
  const cafe = await getCafeFromRequest()
  if (!cafe) return NextResponse.json({ error: 'Cafe not found' }, { status: 401 })
  if (!cafe.staff_pin_hash) return NextResponse.json({ error: 'PIN not configured' }, { status: 400 })

  const body = await request.json().catch(() => ({}))
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid PIN format' }, { status: 400 })

  const pinValid = await verifyPin(parsed.data.pin, cafe.staff_pin_hash)
  if (!pinValid) return NextResponse.json({ error: 'Invalid PIN' }, { status: 401 })

  const token = await createStampToken(cafe.id)
  const qrUrl = `https://${cafe.slug}.${process.env.NEXT_PUBLIC_APP_DOMAIN}/scan/${token}`

  return NextResponse.json({ token, qrUrl, expiresIn: STAMP_TOKEN_TTL_SECONDS })
}
