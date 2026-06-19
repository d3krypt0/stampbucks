/**
 * @jest-environment node
 */
import { POST } from '@/app/api/redeem/confirm/route'
import { NextRequest } from 'next/server'

jest.mock('@/lib/cafe-context', () => ({ getCafeFromRequest: jest.fn() }))
jest.mock('@/lib/tokens', () => ({ validateAndConsumeRedemptionToken: jest.fn() }))
jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn(() => ({
    auth: { getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'owner-1' } } }) },
  })),
}))
jest.mock('@/lib/supabase/service', () => ({ createServiceClient: jest.fn() }))

import { getCafeFromRequest } from '@/lib/cafe-context'
import { validateAndConsumeRedemptionToken } from '@/lib/tokens'
import { createServiceClient } from '@/lib/supabase/service'

const mockCafe = { id: 'cafe-123', slug: 'javahut', reward_name: 'Free Coffee' } as any

describe('POST /api/redeem/confirm', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns 400 when token is invalid', async () => {
    ;(getCafeFromRequest as jest.Mock).mockResolvedValue(mockCafe)
    ;(validateAndConsumeRedemptionToken as jest.Mock).mockResolvedValue({ valid: false, reason: 'Token already used' })
    const req = new NextRequest('http://test.com/api/redeem/confirm', {
      method: 'POST',
      body: JSON.stringify({ token: '00000000-0000-0000-0000-000000000000' }),
      headers: { 'content-type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toBe('Token already used')
  })

  it('resets stamp count and returns success on valid token', async () => {
    ;(getCafeFromRequest as jest.Mock).mockResolvedValue(mockCafe)
    ;(validateAndConsumeRedemptionToken as jest.Mock).mockResolvedValue({
      valid: true,
      data: {},
      loyaltyCardId: 'card-1',
      redemptionTokenId: 'rdt-1',
      rewardName: 'Free Coffee',
    })
    const mockSvc = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      insert: jest.fn().mockResolvedValue({ error: null }),
      single: jest.fn().mockResolvedValue({ data: { stamp_count: 10, total_redeemed: 0 } }),
    }
    ;(createServiceClient as jest.Mock).mockReturnValue(mockSvc)
    const req = new NextRequest('http://test.com/api/redeem/confirm', {
      method: 'POST',
      body: JSON.stringify({ token: '00000000-0000-0000-0000-000000000000' }),
      headers: { 'content-type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.success).toBe(true)
    expect(body.rewardName).toBe('Free Coffee')
  })
})
