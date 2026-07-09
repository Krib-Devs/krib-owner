import React, { useEffect, useState, useCallback } from 'react'
import { Search, ChevronLeft, ChevronRight, Loader2, CalendarCheck } from 'lucide-react'
import { adminBookingService } from '../../../services/api'
import type { AdminBooking } from '../../types'

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  cancelled: 'bg-gray-100 text-gray-600',
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [meta, setMeta] = useState<any>(null)
  const [page, setPage] = useState(1)

  const fetchBookings = useCallback(() => {
    setLoading(true)
    const params: Record<string, unknown> = { search, page }
    if (status) params.status = status

    adminBookingService.getAll(params)
      .then(res => {
        const data = res.data.data || res.data
        setBookings(data.data || data)
        setMeta(data.meta || null)
      })
      .catch(() => setBookings([]))
      .finally(() => setLoading(false))
  }, [search, status, page])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Bookings</h1>
        <p className="text-gray-500 text-sm mt-1">View all platform bookings.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by booking ID, student..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-gray-900 focus:ring-4 focus:ring-gray-900/10 transition-all"
          />
        </div>
        <select
          value={status}
          onChange={e => { setStatus(e.target.value); setPage(1) }}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-gray-900"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <Loader2 size={32} className="animate-spin text-gray-400" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <CalendarCheck size={36} className="mx-auto mb-3 text-gray-300" />
            <p className="font-semibold">No bookings found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50/80 border-b border-gray-100">
                <tr>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Booking</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Student</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Hostel</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Room</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Status</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bookings.map(b => (
                  <tr key={b.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6 font-mono text-xs text-gray-600">
                      {b.booking_id || `#${b.id}`}
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-semibold text-gray-900">{b.student?.name || '—'}</p>
                      <p className="text-xs text-gray-400">{b.student?.email}</p>
                    </td>
                    <td className="py-4 px-6 text-gray-600">
                      <p>{b.hostel?.hostel_name || '—'}</p>
                      <p className="text-xs text-gray-400">{b.hostel?.city}</p>
                    </td>
                    <td className="py-4 px-6 text-gray-600">
                      {b.room?.room_type || '—'}
                      {b.room?.price_per_month && (
                        <p className="text-xs text-gray-400">GHS {b.room.price_per_month}/mo</p>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide ${statusColors[b.status] || 'bg-gray-100 text-gray-600'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-500 text-xs">
                      {b.created_at ? new Date(b.created_at).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
            <span>Page {meta.current_page} of {meta.last_page}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40"><ChevronLeft size={16} /></button>
              <button disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
