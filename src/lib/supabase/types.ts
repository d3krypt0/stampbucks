export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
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
        Insert: Omit<Database['public']['Tables']['cafes']['Row'], 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Database['public']['Tables']['cafes']['Insert']>
      }
      customers: {
        Row: { id: string; phone: string; display_name: string | null; created_at: string }
        Insert: Omit<Database['public']['Tables']['customers']['Row'], 'created_at'> & { created_at?: string }
        Update: Partial<Database['public']['Tables']['customers']['Insert']>
      }
      loyalty_cards: {
        Row: { id: string; customer_id: string; cafe_id: string; stamp_count: number; total_earned: number; total_redeemed: number; created_at: string }
        Insert: Omit<Database['public']['Tables']['loyalty_cards']['Row'], 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Database['public']['Tables']['loyalty_cards']['Insert']>
      }
      stamp_tokens: {
        Row: { id: string; token: string; cafe_id: string; expires_at: string; used_at: string | null; used_by: string | null; created_at: string }
        Insert: Omit<Database['public']['Tables']['stamp_tokens']['Row'], 'id' | 'token' | 'created_at'> & { id?: string; token?: string; created_at?: string }
        Update: Partial<Database['public']['Tables']['stamp_tokens']['Insert']>
      }
      redemption_tokens: {
        Row: { id: string; token: string; loyalty_card_id: string; expires_at: string; used_at: string | null; created_at: string }
        Insert: Omit<Database['public']['Tables']['redemption_tokens']['Row'], 'id' | 'token' | 'created_at'> & { id?: string; token?: string; created_at?: string }
        Update: Partial<Database['public']['Tables']['redemption_tokens']['Insert']>
      }
      redemptions: {
        Row: { id: string; loyalty_card_id: string; redemption_token_id: string; stamps_at_redemption: number; reward_name: string; created_at: string }
        Insert: Omit<Database['public']['Tables']['redemptions']['Row'], 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Database['public']['Tables']['redemptions']['Insert']>
      }
    }
  }
}
