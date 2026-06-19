/**
 * @jest-environment node
 */
import { POST } from '@/app/api/redeem/generate/route'
import { NextRequest } from 'next/server'

jest.mock('@/lib/cafe-context', () => ({ getCafeFromRequest: jest.fn() }))
jest.mock('@/lib/tokens', () => ({ createRedemptionToken: jest.fn(), REDEMPTION_TOKEN_TTL_SECONDS: 600 }))
jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn(() => ({
    auth: { getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'cust-1' } } }) },
  })),
}))
jest.mock('@/lib/supabase/service', () => ({ createServiceClient: jest.fn() }))

import { getCafeFromRequest } from '@/lib/cafe-context'
import { createRedemptionToken } from '@/lib/tokens'
import { createServiceClient } from '@/lib/supabase/service'

const mockCafe = { id: 'cafe-123', slug: 'javahut', stamps_required: 10 } as any
const mockCard = { id: 'card-1', stamp_count: 10, customer_id: 'cust-1', cafe_id: 'cafe-123' }

describe('POST /api/redeem/generate', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(getCafeFromRequest as jest.Mock).mockResolvedValue(mockCafe)
    const mockSvc = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: mockCard }),
    }
    ;(createServiceClient as jest.Mock).mockReturnValue(mockSvc)
  })

  it('returns 400 when card is not full', async () => {
    const notFullCard = { ...mockCard, stamp_count: 5 }
    const mockSvc = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: notFullCard }),
    }
    ;(createServiceClient as jest.Mock).mockReturnValue(mockSvc)
    const req = new NextRequest('http://test.com/api/redeem/generate', { method: 'POST' })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toBe('Card not full')
  })

  it('returns token and QR URL when card is full', async () => {
    ;(createRedemptionToken as jest.Mock).mockResolvedValue('redeem-token-uuid')
    const req = new NextRequest('http://test.com/api/redeem/generate', { method: 'POST' })
    const res = await POST(req)
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.token).toBe('redeem-token-uuid')
    expect(body.qrUrl).toContain('redeem-token-uuid')
  })
})
