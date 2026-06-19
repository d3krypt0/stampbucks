export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export type Database = {
  public: {
    Tables: {
      cafes: {
        Row: {
          id: string
          owner_id: string | null
          slug: string
          name: string
          logo_url: string | null
          primary_color: string
          secondary_color: string
          stamps_required: number
          reward_name: string
          staff_pin_hash: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          owner_id?: string | null
          slug: string
          name: string
          logo_url?: string | null
          primary_color?: string
          secondary_color?: string
          stamps_required?: number
          reward_name?: string
          staff_pin_hash?: string | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          owner_id?: string | null
          slug?: string
          name?: string
          logo_url?: string | null
          primary_color?: string
          secondary_color?: string
          stamps_required?: number
          reward_name?: string
          staff_pin_hash?: string | null
          is_active?: boolean
          created_at?: string
        }
        Relationships: []
      }
      customers: {
        Row: { id: string; phone: string; display_name: string | null; created_at: string }
        Insert: { id: string; phone: string; display_name?: string | null; created_at?: string }
        Update: { id?: string; phone?: string; display_name?: string | null; created_at?: string }
        Relationships: []
      }
      loyalty_cards: {
        Row: { id: string; customer_id: string; cafe_id: string; stamp_count: number; total_earned: number; total_redeemed: number; created_at: string }
        Insert: { id?: string; customer_id: string; cafe_id: string; stamp_count?: number; total_earned?: number; total_redeemed?: number; created_at?: string }
        Update: { id?: string; customer_id?: string; cafe_id?: string; stamp_count?: number; total_earned?: number; total_redeemed?: number; created_at?: string }
        Relationships: []
      }
      stamp_tokens: {
        Row: { id: string; token: string; cafe_id: string; expires_at: string; used_at: string | null; used_by: string | null; created_at: string }
        Insert: { id?: string; token?: string; cafe_id: string; expires_at: string; used_at?: string | null; used_by?: string | null; created_at?: string }
        Update: { id?: string; token?: string; cafe_id?: string; expires_at?: string; used_at?: string | null; used_by?: string | null; created_at?: string }
        Relationships: []
      }
      redemption_tokens: {
        Row: { id: string; token: string; loyalty_card_id: string; expires_at: string; used_at: string | null; created_at: string }
        Insert: { id?: string; token?: string; loyalty_card_id: string; expires_at: string; used_at?: string | null; created_at?: string }
        Update: { id?: string; token?: string; loyalty_card_id?: string; expires_at?: string; used_at?: string | null; created_at?: string }
        Relationships: []
      }
      redemptions: {
        Row: { id: string; loyalty_card_id: string; redemption_token_id: string; stamps_at_redemption: number; reward_name: string; created_at: string }
        Insert: { id?: string; loyalty_card_id: string; redemption_token_id: string; stamps_at_redemption: number; reward_name: string; created_at?: string }
        Update: { id?: string; loyalty_card_id?: string; redemption_token_id?: string; stamps_at_redemption?: number; reward_name?: string; created_at?: string }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
