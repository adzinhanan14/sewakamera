// Tipe untuk supabase/migrations. Bisa dibuat ulang dengan:
// npx supabase gen types typescript --project-id ID_PROJECT --schema public
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]
export type UserRole = 'customer' | 'admin'
export type UnitStatus = 'available' | 'maintenance' | 'retired'
export type BookingStatus = 'pending' | 'paid' | 'confirmed' | 'ongoing' | 'completed' | 'cancelled' | 'expired'

type Rel<N extends string, C extends string, R extends string> = {
  foreignKeyName: N; columns: [C]; isOneToOne: false; referencedRelation: R; referencedColumns: ['id']
}
type Table<Row, Required extends keyof Row, Rels extends unknown[] = []> = {
  Row: Row
  Insert: Partial<Row> & Pick<Row, Required>
  Update: Partial<Row>
  Relationships: Rels
}

export type Database = {
  public: {
    Tables: {
      profiles: Table<{ id: string; full_name: string; phone: string | null; role: UserRole; created_at: string }, 'id'>
      categories: Table<{ id: number; name: string; slug: string }, 'name' | 'slug'>
      products: Table<
        {
          id: number; category_id: number; name: string; slug: string; brand: string; description: string; specs: Json
          daily_price: number; deposit: number; is_active: boolean; created_at: string
        },
        'category_id' | 'name' | 'slug' | 'brand' | 'daily_price',
        [Rel<'products_category_id_fkey', 'category_id', 'categories'>]
      >
      product_images: Table<
        { id: number; product_id: number; path: string; alt: string; sort_order: number },
        'product_id' | 'path' | 'alt',
        [Rel<'product_images_product_id_fkey', 'product_id', 'products'>]
      >
      units: Table<
        { id: number; product_id: number; serial_number: string; status: UnitStatus; condition_note: string },
        'product_id' | 'serial_number',
        [Rel<'units_product_id_fkey', 'product_id', 'products'>]
      >
      bookings: Table<
        {
          id: string; code: string; user_id: string; start_date: string; end_date: string; days: number; status: BookingStatus
          subtotal: number; deposit_total: number; late_fee: number; damage_fee: number; customer_note: string; admin_note: string
          expires_at: string; paid_at: string | null; picked_up_at: string | null; returned_at: string | null; created_at: string
        },
        'user_id' | 'start_date' | 'end_date' | 'days',
        [Rel<'bookings_user_id_fkey', 'user_id', 'profiles'>]
      >
      booking_items: Table<
        {
          id: number; booking_id: string; product_id: number; unit_id: number; product_name: string
          daily_price: number; deposit: number; period: string; is_blocking: boolean
        },
        'booking_id' | 'product_id' | 'unit_id' | 'product_name' | 'daily_price' | 'deposit' | 'period',
        [
          Rel<'booking_items_booking_id_fkey', 'booking_id', 'bookings'>,
          Rel<'booking_items_product_id_fkey', 'product_id', 'products'>,
          Rel<'booking_items_unit_id_fkey', 'unit_id', 'units'>,
        ]
      >
    }
    Views: Record<never, never>
    Functions: {
      get_availability: { Args: { p_start: string; p_end: string }; Returns: { product_id: number; available: number }[] }
      create_booking: { Args: { p_start: string; p_end: string; p_items: Json; p_note?: string }; Returns: string }
      simulate_payment: { Args: { p_booking: string }; Returns: undefined }
      cancel_booking: { Args: { p_booking: string }; Returns: undefined }
      advance_booking: { Args: { p_booking: string }; Returns: undefined }
      complete_booking: { Args: { p_booking: string; p_damage_fee?: number; p_note?: string }; Returns: undefined }
    }
    Enums: { user_role: UserRole; unit_status: UnitStatus; booking_status: BookingStatus }
    CompositeTypes: Record<never, never>
  }
}
