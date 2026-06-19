import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { hashPin } from '@/lib/pin'

const schema = z.object({ pin: z.string().length(4).regex(/^\d{4}$/) })

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid PIN format' }, { status: 400 })

  const hash = await hashPin(parsed.data.pin)
  return NextResponse.json({ hash })
}
