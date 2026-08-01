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
  cancellation_reason?: string
  confirmed_at?: string
  cancelled_at?: string
  student?: { id: number; name: string; email: string; phone_number?: string }
  room?: Room
  hostel?: Hostel
  created_at?: string
}

// ─── Dashboard Stats ────────────────────────────────────────────────────
export interface DashboardStats {
  total_hostels?: number
  bookings?: {
    total?: number
    pending?: number
    confirmed?: number
    completed?: number
  }
  revenue?: {
    total?: number
    currency?: string
  }
  reviews?: {
    total?: number
    average_rating?: number
  }
  recent_bookings?: Array<{
    id: number
    status: string
    amount_paid?: number
    student?: { id: number; name: string; email: string }
    hostel?: { id: number; hostel_name: string }
    room?: { id: number; room_type: string }
    created_at?: string
  }>
}

// ─── Admin Types ────────────────────────────────────────────────────────
export interface AdminUser {
  id: number
  name: string
  email: string
}

export interface AdminStudent {
  id: number
  name: string
  email: string
  student_id: string
  phone_number: string
  university: string
  is_suspended: boolean
  bookings_count?: number
}

export interface AdminHostelOwner {
  id: number
  name: string
  email: string
  phone_number: string
  hostel_owner_id?: string
  is_verified: boolean
  is_suspended: boolean
  hostels_count?: number
}

export interface AdminDashboardStats {
  total_students?: number
  total_hostel_owners?: number
  total_hostels?: number
  total_bookings?: number
  pending_bookings?: number
  total_reviews?: number
}

export interface AdminBooking {
  id: number
  booking_id?: string
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled'
  payment_status?: string
  student?: { id: number; name: string; email: string; student_id?: string }
  hostel?: { id: number; hostel_name: string; city: string }
  room?: { id: number; room_type: string; price_per_month: number }
  created_at?: string
}

export interface AdminReview {
  id: number
  rating: number
  comment?: string
  student?: { id: number; name: string; email: string }
  hostel?: { id: number; hostel_name: string; city: string }
  created_at?: string
}
