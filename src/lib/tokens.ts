import { createServiceClient } from '@/lib/supabase/service'

export const STAMP_TOKEN_TTL_SECONDS = 120
export const REDEMPTION_TOKEN_TTL_SECONDS = 600

export async function createStampToken(cafeId: string): Promise<string> {
  const supabase = createServiceClient()
  const expiresAt = new Date(Date.now() + STAMP_TOKEN_TTL_SECONDS * 1000).toISOString()
  const { data, error } = await supabase
    .from('stamp_tokens')
    .insert({ cafe_id: cafeId, expires_at: expiresAt })
    .select('token')
    .single()
  if (error) throw new Error(`Failed to create stamp token: ${error.message}`)
  return data.token
}

export type TokenValidationResult =
  | { valid: true; data: Record<string, unknown> }
  | { valid: false; reason: string }

export async function validateAndConsumeStampToken(
  token: string,
  cafeId: string,
  customerId: string
): Promise<TokenValidationResult> {
  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from('stamp_tokens')
    .select('*')
    .eq('token', token)
    .single()

  if (error || !data) return { valid: false, reason: 'Token not found' }
  if (data.used_at) return { valid: false, reason: 'Token already used' }
  if (new Date(data.expires_at) < new Date()) return { valid: false, reason: 'Token expired' }
  if (data.cafe_id !== cafeId) return { valid: false, reason: 'Token is for a different cafe' }

  await supabase
    .from('stamp_tokens')
    .update({ used_at: new Date().toISOString(), used_by: customerId })
    .eq('id', data.id)

  return { valid: true, data: {} }
}

export async function createRedemptionToken(loyaltyCardId: string): Promise<string> {
  const supabase = createServiceClient()
  const expiresAt = new Date(Date.now() + REDEMPTION_TOKEN_TTL_SECONDS * 1000).toISOString()
  const { data, error } = await supabase
    .from('redemption_tokens')
    .insert({ loyalty_card_id: loyaltyCardId, expires_at: expiresAt })
    .select('token')
    .single()
  if (error) throw new Error(`Failed to create redemption token: ${error.message}`)
  return data.token
}

export type RedemptionValidationResult =
  | { valid: true; data: Record<string, unknown>; loyaltyCardId: string; redemptionTokenId: string; rewardName: string }
  | { valid: false; reason: string }

export async function validateAndConsumeRedemptionToken(
  token: string,
  cafeId: string
): Promise<RedemptionValidationResult> {
  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from('redemption_tokens')
    .select('*, loyalty_cards(*, cafes(*))')
    .eq('token', token)
    .single()

  if (error || !data) return { valid: false, reason: 'Token not found' }
  if (data.used_at) return { valid: false, reason: 'Token already used' }
  if (new Date(data.expires_at) < new Date()) return { valid: false, reason: 'Token expired' }

  const card = data.loyalty_cards as { cafe_id: string; cafes: { reward_name: string } }
  if (card?.cafe_id !== cafeId) return { valid: false, reason: 'Token is for a different cafe' }

  await supabase
    .from('redemption_tokens')
    .update({ used_at: new Date().toISOString() })
    .eq('id', data.id)

  return {
    valid: true,
    data: {},
    loyaltyCardId: data.loyalty_card_id,
    redemptionTokenId: data.id,
    rewardName: card.cafes?.reward_name,
  }
}
