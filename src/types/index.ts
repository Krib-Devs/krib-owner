// ─── Auth & User Types ──────────────────────────────────────────────────
export interface OwnerUser {
  id: number
  name: string
  email: string
  phone_number: string
  location: string
  ghana_card_number?: string
  is_verified?: boolean
  created_at?: string
}

export interface AuthResponse {
  token: string
  user: OwnerUser
  role?: string
}

// ─── Hostel Types ───────────────────────────────────────────────────────
export interface Hostel {
  id: number
  hostel_owner_id: number
  hostel_code: string
  hostel_name: string
  description: string
  city: string
  property_type: string
  amenities: string[]
  area: string
  university?: string
  gps_address?: string
  latitude?: number
  longitude?: number
  distance_from_campus: string
  room_types: string
  price_per_month: number
  total_beds_available: number
  image: string
  rules?: string[]
  is_active?: boolean
  is_verified?: boolean
  is_suspended?: boolean
  rooms_count?: number
  bookings_count?: number
  reviews_count?: number
  reviews_avg_rating?: number
  created_at?: string
  updated_at?: string
}

// ─── Room Types ─────────────────────────────────────────────────────────
export interface Room {
  id: number
  hostel_id: number
  room_type: string
  price_per_semester?: number
  price_per_month: number
  total_beds: number
  available_beds: number
  description?: string
  images?: string[]
  is_available?: boolean
  created_at?: string
}

// ─── Booking Types ──────────────────────────────────────────────────────
export interface Booking {
  id: number
  student_id?: number
  room_id?: number
  hostel_id?: number
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled'
  check_in_date?: string
  check_out_date?: string
  total_price?: number
  student?: { id: number; name: string; email: string; phone_number?: string }
  room?: Room
  hostel?: Hostel
  created_at?: string
}

// ─── Dashboard Stats ────────────────────────────────────────────────────
export interface DashboardStats {
  total_hostels?: number
  total_rooms?: number
  total_bookings?: number
  pending_bookings?: number
  confirmed_bookings?: number
  total_revenue?: number
  occupancy_rate?: number
}
