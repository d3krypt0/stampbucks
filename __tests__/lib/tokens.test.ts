import { STAMP_TOKEN_TTL_SECONDS, REDEMPTION_TOKEN_TTL_SECONDS } from '@/lib/tokens'

describe('Token TTL constants', () => {
  it('stamp token TTL is 120 seconds', () => {
    expect(STAMP_TOKEN_TTL_SECONDS).toBe(120)
  })

  it('redemption token TTL is 600 seconds', () => {
    expect(REDEMPTION_TOKEN_TTL_SECONDS).toBe(600)
  })
})
