import { useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarCheck, Check, Loader2, Search, X } from 'lucide-react'
import Swal from 'sweetalert2'
import { ownerBookingService } from '../../services/api'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import type { Booking } from '../types'

const statusOptions = [
  { value: '', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'rejected', label: 'Rejected' },
]

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const fetchBookings = useCallback(() => {
    setLoading(true)
    ownerBookingService.getAll()
      .then(res => {
        const payload = res.data.data || res.data
        const items = Array.isArray(payload) ? payload : payload.data || []
        setBookings(items)
      })
      .catch(() => setBookings([]))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  const filteredBookings = useMemo(() => {
    const term = search.trim().toLowerCase()

    return bookings.filter((booking) => {
      const matchesStatus = !status || booking.status === status
      const matchesSearch = !term || [
        booking.student?.name,
        booking.student?.email,
        booking.hostel?.hostel_name,
        booking.room?.room_type,
        booking.id,
      ].some(value => String(value ?? '').toLowerCase().includes(term))

      return matchesStatus && matchesSearch
    })
  }, [bookings, search, status])

  const handleConfirm = async (id: number) => {
    const result = await Swal.fire({
      title: 'Confirm booking?',
      text: 'This booking will move to confirmed status.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#FF400D',
      confirmButtonText: 'Yes, confirm',
      cancelButtonText: 'Cancel',
    })

    if (!result.isConfirmed) return

    try {
      const res = await ownerBookingService.confirm(id)
      const updated = res.data.data || res.data
      setBookings(current => current.map(booking => booking.id === id ? { ...booking, ...updated, status: updated.status || 'confirmed' } : booking))
      await Swal.fire({ title: 'Booking confirmed', text: 'The booking is now confirmed.', icon: 'success', confirmButtonColor: '#FF400D' })
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Could not confirm booking.'
      await Swal.fire({ title: 'Unable to confirm', text: message, icon: 'error', confirmButtonColor: '#FF400D' })
    }
  }

  const handleReject = async (id: number) => {
    const result = await Swal.fire({
      title: 'Reject booking?',
      text: 'Add an optional reason for rejecting this booking.',
      icon: 'warning',
      input: 'textarea',
      inputLabel: 'Cancellation reason',
      inputPlaceholder: 'Rejected by hostel owner',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Yes, reject',
      cancelButtonText: 'Cancel',
    })

    if (!result.isConfirmed) return

    try {
      const res = await ownerBookingService.reject(id, { cancellation_reason: result.value || 'Rejected by hostel owner' })
      const updated = res.data.data || res.data
      setBookings(current => current.map(booking => booking.id === id ? { ...booking, ...updated, status: updated.status || 'cancelled' } : booking))
      await Swal.fire({ title: 'Booking rejected', text: 'The booking has been rejected and bed availability restored.', icon: 'success', confirmButtonColor: '#FF400D' })
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Could not reject booking.'
      await Swal.fire({ title: 'Unable to reject', text: message, icon: 'error', confirmButtonColor: '#FF400D' })
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Bookings</h1>
        <p className="text-gray-500 text-sm mt-1">Review and manage booking requests for your hostels.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search student, hostel, room..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-gray-900 focus:ring-4 focus:ring-gray-900/10 transition-all"
          />
        </div>

        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-gray-900"
        >
          {statusOptions.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-20 text-center">
          <Loader2 size={30} className="animate-spin text-gray-400 mx-auto" />
        </div>
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings found"
          description="Your booking requests will appear here once students begin reserving rooms."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50/80 border-b border-gray-100">
                <tr>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Booking</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Student</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Hostel</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Room</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Status</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6 font-mono text-xs text-gray-600">#{booking.id}</td>
                    <td className="py-4 px-6">
                      <p className="font-semibold text-gray-900">{booking.student?.name || '—'}</p>
                      <p className="text-xs text-gray-400">{booking.student?.email || '—'}</p>
                    </td>
                    <td className="py-4 px-6 text-gray-600">{booking.hostel?.hostel_name || '—'}</td>
                    <td className="py-4 px-6 text-gray-600">
                      <p>{booking.room?.room_type || '—'}</p>
                      <p className="text-xs text-gray-400">GHS {booking.room?.price_per_month ?? '—'}/mo</p>
                    </td>
                    <td className="py-4 px-6">
                      <StatusBadge status={booking.status || 'pending'} />
                    </td>
                    <td className="py-4 px-6">
                      {booking.status === 'pending' ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleConfirm(booking.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <Check size={14} /> Confirm
                          </button>
                          <button
                            onClick={() => handleReject(booking.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            <X size={14} /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">No action</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
