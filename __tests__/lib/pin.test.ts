import { hashPin, verifyPin } from '@/lib/pin'

describe('PIN utilities', () => {
  it('hashes a PIN and verifies it correctly', async () => {
    const hash = await hashPin('1234')
    expect(await verifyPin('1234', hash)).toBe(true)
  })

  it('rejects wrong PIN', async () => {
    const hash = await hashPin('1234')
    expect(await verifyPin('9999', hash)).toBe(false)
  })
})
