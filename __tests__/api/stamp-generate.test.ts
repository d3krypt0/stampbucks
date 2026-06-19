/**
 * @jest-environment node
 */
import { POST } from '@/app/api/stamp/generate/route'
import { NextRequest } from 'next/server'

jest.mock('@/lib/cafe-context', () => ({ getCafeFromRequest: jest.fn() }))
jest.mock('@/lib/tokens', () => ({ createStampToken: jest.fn(), STAMP_TOKEN_TTL_SECONDS: 120 }))
jest.mock('@/lib/pin', () => ({ verifyPin: jest.fn() }))
jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn(() => ({ auth: { getUser: jest.fn() } })),
}))

import { getCafeFromRequest } from '@/lib/cafe-context'
import { createStampToken } from '@/lib/tokens'
import { verifyPin } from '@/lib/pin'

const mockCafe = {
  id: 'cafe-123', slug: 'javahut', name: 'Java Hut',
  staff_pin_hash: '$2a$10$hash', is_active: true,
  stamps_required: 10, reward_name: 'Free Coffee',
  primary_color: '#2d6a4f', secondary_color: '#52b788',
  logo_url: null, owner_id: 'owner-1', created_at: '2026-01-01',
}

describe('POST /api/stamp/generate', () => {
  beforeEach(() => jest.clearAllMocks())

  it('returns 401 when no cafe found', async () => {
    ;(getCafeFromRequest as jest.Mock).mockResolvedValue(null)
    const req = new NextRequest('http://javahut.stampbucks.app/api/stamp/generate', {
      method: 'POST',
      body: JSON.stringify({ pin: '1234' }),
      headers: { 'content-type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(401)
    const body = await res.json()
    expect(body.error).toBe('Cafe not found')
  })

  it('returns 401 when PIN is wrong', async () => {
    ;(getCafeFromRequest as jest.Mock).mockResolvedValue(mockCafe)
    ;(verifyPin as jest.Mock).mockResolvedValue(false)
    const req = new NextRequest('http://javahut.stampbucks.app/api/stamp/generate', {
      method: 'POST',
      body: JSON.stringify({ pin: '9999' }),
      headers: { 'content-type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(401)
    const body = await res.json()
    expect(body.error).toBe('Invalid PIN')
  })

  it('returns token and QR URL on valid PIN', async () => {
    ;(getCafeFromRequest as jest.Mock).mockResolvedValue(mockCafe)
    ;(verifyPin as jest.Mock).mockResolvedValue(true)
    ;(createStampToken as jest.Mock).mockResolvedValue('token-uuid-abc')
    const req = new NextRequest('http://javahut.stampbucks.app/api/stamp/generate', {
      method: 'POST',
      body: JSON.stringify({ pin: '1234' }),
      headers: { 'content-type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.token).toBe('token-uuid-abc')
    expect(body.qrUrl).toContain('token-uuid-abc')
    expect(body.expiresIn).toBe(120)
  })
})
