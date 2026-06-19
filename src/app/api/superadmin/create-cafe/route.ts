import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/service'

const schema = z.object({
  cafeName: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  ownerEmail: z.string().email(),
})

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}))
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })

  const service = createServiceClient()

  const { data: inviteData, error: inviteError } = await service.auth.admin.inviteUserByEmail(
    parsed.data.ownerEmail
  )
  if (inviteError) return NextResponse.json({ error: inviteError.message }, { status: 400 })

  const { error: cafeError } = await service.from('cafes').insert({
    slug: parsed.data.slug,
    name: parsed.data.cafeName,
    owner_id: inviteData.user.id,
  })
  if (cafeError) return NextResponse.json({ error: cafeError.message }, { status: 400 })

  return NextResponse.json({ success: true })
}
