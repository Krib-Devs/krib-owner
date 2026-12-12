import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL_PRODUCTION || import.meta.env.VITE_API_URL

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Attach auth token automatically
api.interceptors.request.use(config => {
  const token = localStorage.getItem('krib_owner_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      const isAdminRoute = window.location.pathname.startsWith('/krib-admin')
      localStorage.removeItem('krib_owner_token')
      localStorage.removeItem('krib_owner_role')
      localStorage.removeItem('krib_admin_user')

      const path = window.location.pathname
      if (isAdminRoute && path !== '/krib-admin/login') {
        window.location.href = '/krib-admin/login'
      } else if (
        !isAdminRoute &&
        path !== '/login' &&
        path !== '/register'
      ) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// ─── Hostel Owner Auth ────────────────────────────────────────────────────
export const ownerAuthService = {
  register: (data: {
    name: string
    email: string
    phone_number: string
    location: string
    password: string
    password_confirmation: string
    ghana_card_number?: string
  }) => api.post('/api/auth/hostel-owner/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/api/auth/hostel-owner/login', data),

  logout: () => api.post('/api/hostel-owner/logout'),
}

// ─── Admin Auth ───────────────────────────────────────────────────────────
export const adminAuthService = {
  login: (data: { email: string; password: string }) =>
    api.post('/api/auth/admin/login', data),

  logout: () => api.post('/api/admin/logout'),
}

// ─── Owner Profile ────────────────────────────────────────────────────────
export const ownerProfileService = {
  get: () => api.get('/api/hostel-owner/profile'),

  update: (data: {
    name?: string
    email?: string
    phone_number?: string
    business_name?: string
  }) => api.put('/api/hostel-owner/profile', data),

  changePassword: (data: {
    current_password: string
    password: string
    password_confirmation: string
  }) => api.put('/api/hostel-owner/profile/password', data),
}

// ─── Owner Dashboard ─────────────────────────────────────────────────────
export const ownerDashboardService = {
  stats: () => api.get('/api/hostel-owner/dashboard/stats'),
}

// ─── Owner Hostels ────────────────────────────────────────────────────────
export const ownerHostelService = {
  getAll: () => api.get('/api/hostel-owner/hostels'),

  getById: (id: string | number) => api.get(`/api/hostel-owner/hostels/${id}`),

  create: (data: {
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
  }) => api.post('/api/hostel-owner/hostels', data),

  update: (id: string | number, data: Record<string, unknown>) =>
    api.put(`/api/hostel-owner/hostels/${id}`, data),

  delete: (id: string | number) =>
    api.delete(`/api/hostel-owner/hostels/${id}`),
}

// ─── Owner Rooms ──────────────────────────────────────────────────────────
export const ownerRoomService = {
  create: (hostelId: string | number, data: {
    room_type: string
    price_per_semester?: number
    price_per_month: number
    total_beds: number
    description?: string
    images?: string[]
  }) => api.post(`/api/hostel-owner/hostels/${hostelId}/rooms`, data),

  update: (id: string | number, data: Record<string, unknown>) =>
    api.put(`/api/hostel-owner/rooms/${id}`, data),

  delete: (id: string | number) =>
    api.delete(`/api/hostel-owner/rooms/${id}`),
}

// ─── Owner Bookings ──────────────────────────────────────────────────────
export const ownerBookingService = {
  getAll: () => api.get('/api/hostel-owner/bookings'),

  confirm: (id: string | number) =>
    api.put(`/api/hostel-owner/bookings/${id}/confirm`),

  reject: (id: string | number, data?: { cancellation_reason?: string }) =>
    api.put(`/api/hostel-owner/bookings/${id}/reject`, data),
}

// ─── Admin Dashboard ─────────────────────────────────────────────────────
export const adminDashboardService = {
  stats: () => api.get('/api/admin/dashboard/stats'),
}

// ─── Admin Students ──────────────────────────────────────────────────────
export const adminStudentService = {
  getAll: (params?: Record<string, unknown>) =>
    api.get('/api/admin/students', { params }),

  getById: (id: string | number) => api.get(`/api/admin/students/${id}`),

  suspend: (id: string | number) =>
    api.put(`/api/admin/students/${id}/suspend`),
}

// ─── Admin Hostel Owners ─────────────────────────────────────────────────
export const adminHostelOwnerService = {
  getAll: (params?: Record<string, unknown>) =>
    api.get('/api/admin/hostel-owners', { params }),

  getById: (id: string | number) => api.get(`/api/admin/hostel-owners/${id}`),

  verify: (id: string | number) =>
    api.put(`/api/admin/hostel-owners/${id}/verify`),

  suspend: (id: string | number) =>
    api.put(`/api/admin/hostel-owners/${id}/suspend`),
}

// ─── Admin Hostels ───────────────────────────────────────────────────────
export const adminHostelService = {
  getAll: (params?: Record<string, unknown>) =>
    api.get('/api/admin/hostels', { params }),

  verify: (id: string | number) =>
    api.put(`/api/admin/hostels/${id}/verify`),

  suspend: (id: string | number) =>
    api.put(`/api/admin/hostels/${id}/suspend`),
}

// ─── Admin Bookings ──────────────────────────────────────────────────────
export const adminBookingService = {
  getAll: (params?: Record<string, unknown>) =>
    api.get('/api/admin/bookings', { params }),
}

// ─── Admin Reviews ───────────────────────────────────────────────────────
export const adminReviewService = {
  getAll: (params?: Record<string, unknown>) =>
    api.get('/api/admin/reviews', { params }),

  delete: (id: string | number) =>
    api.delete(`/api/admin/reviews/${id}`),
}

export default api
