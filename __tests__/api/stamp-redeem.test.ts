/**
 * @jest-environment node
 */
import { POST } from '@/app/api/stamp/redeem/route'
import { NextRequest } from 'next/server'

jest.mock('@/lib/cafe-context', () => ({ getCafeFromRequest: jest.fn() }))
jest.mock('@/lib/tokens', () => ({ validateAndConsumeStampToken: jest.fn() }))
jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn(() => ({
    auth: { getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'customer-1' } } }) },
  })),
}))
jest.mock('@/lib/supabase/service', () => ({ createServiceClient: jest.fn() }))

import { getCafeFromRequest } from '@/lib/cafe-context'
import { validateAndConsumeStampToken } from '@/lib/tokens'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

const mockCafe = { id: 'cafe-123', slug: 'javahut', stamps_required: 10 } as any
const mockServiceClient = {
  from: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  eq: jest.fn().mockReturnThis(),
  insert: jest.fn().mockReturnThis(),
  update: jest.fn().mockReturnThis(),
  upsert: jest.fn().mockReturnThis(),
  single: jest.fn(),
}

describe('POST /api/stamp/redeem', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(createServiceClient as jest.Mock).mockReturnValue(mockServiceClient)
  })

  it('returns 401 when not authenticated', async () => {
    ;(getCafeFromRequest as jest.Mock).mockResolvedValue(mockCafe)
    ;(createClient as jest.Mock).mockReturnValue({
      auth: { getUser: jest.fn().mockResolvedValue({ data: { user: null } }) },
    })
    const req = new NextRequest('http://test.com/api/stamp/redeem', {
      method: 'POST',
      body: JSON.stringify({ token: 'some-token' }),
      headers: { 'content-type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(401)
  })

  it('returns 400 when token is invalid', async () => {
    ;(getCafeFromRequest as jest.Mock).mockResolvedValue(mockCafe)
    ;(createClient as jest.Mock).mockReturnValue({
      auth: { getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'customer-1' } } }) },
    })
    ;(validateAndConsumeStampToken as jest.Mock).mockResolvedValue({ valid: false, reason: 'Token expired' })
    const req = new NextRequest('http://test.com/api/stamp/redeem', {
      method: 'POST',
      body: JSON.stringify({ token: '00000000-0000-0000-0000-000000000000' }),
      headers: { 'content-type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toBe('Token expired')
  })
})
