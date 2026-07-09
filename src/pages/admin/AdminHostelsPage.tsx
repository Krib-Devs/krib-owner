import React, { useEffect, useState, useCallback } from 'react'
import { Search, Ban, CheckCircle, ChevronLeft, ChevronRight, Loader2, Building2, Bed, Star, MapPin } from 'lucide-react'
import { adminHostelService } from '../../../services/api'
import type { Hostel } from '../../types'
import StatusBadge from '../../components/ui/StatusBadge'
import Swal from 'sweetalert2'

export default function AdminHostelsPage() {
  const [hostels, setHostels] = useState<Hostel[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [meta, setMeta] = useState<any>(null)
  const [page, setPage] = useState(1)

  const fetchHostels = useCallback(() => {
    setLoading(true)
    adminHostelService.getAll({ search, page })
      .then(res => {
        const data = res.data.data || res.data
        setHostels(data.data || data)
        setMeta(data.meta || null)
      })
      .catch(() => setHostels([]))
      .finally(() => setLoading(false))
  }, [search, page])

  useEffect(() => { fetchHostels() }, [fetchHostels])

  const handleVerify = async (hostel: Hostel) => {
    const result = await Swal.fire({
      title: 'Verify Hostel?',
      text: `Verify "${hostel.hostel_name}" as a legitimate listing?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#16a34a',
      confirmButtonText: 'Yes, verify'
    })
    if (result.isConfirmed) {
      try {
        await adminHostelService.verify(hostel.id)
        fetchHostels()
        Swal.fire('Verified!', 'Hostel has been verified.', 'success')
      } catch {
        Swal.fire('Error', 'Verification failed.', 'error')
      }
    }
  }

  const handleSuspend = async (hostel: Hostel) => {
    const action = hostel.is_active === false ? 'Activate' : 'Suspend'
    const result = await Swal.fire({
      title: `${action} Hostel?`,
      text: `Are you sure you want to ${action.toLowerCase()} "${hostel.hostel_name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: hostel.is_active === false ? '#16a34a' : '#dc2626',
      confirmButtonText: `Yes, ${action}`
    })
    if (result.isConfirmed) {
      try {
        await adminHostelService.suspend(hostel.id)
        fetchHostels()
        Swal.fire('Done!', `Hostel has been ${action.toLowerCase()}d.`, 'success')
      } catch {
        Swal.fire('Error', 'Action failed.', 'error')
      }
    }
  }

  const pageNumbers = () => {
    if (!meta) return []
    const pages: (number | string)[] = []
    const maxVisible = 5
    const total = meta.last_page
    const current = meta.current_page

    if (total <= maxVisible + 2) {
      for (let i = 1; i <= total; i++) pages.push(i)
    } else {
      if (current <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i)
        pages.push('...')
        pages.push(total)
      } else if (current >= total - 2) {
        pages.push(1)
        pages.push('...')
        for (let i = total - 3; i <= total; i++) pages.push(i)
      } else {
        pages.push(1)
        pages.push('...')
        for (let i = current - 1; i <= current + 1; i++) pages.push(i)
        pages.push('...')
        pages.push(total)
      }
    }
    return pages
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Hostels</h1>
        <p className="text-gray-500 text-sm mt-1">Review and moderate all platform hostels.</p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative max-w-sm w-full">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, city, area..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-krib focus:ring-4 focus:ring-krib/10 transition-all"
          />
        </div>
        {meta && (
          <p className="text-sm text-gray-500">
            Showing <span className="font-semibold text-gray-900">{hostels.length}</span> of <span className="font-semibold text-gray-900">{meta.total}</span> hostels
          </p>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <Loader2 size={32} className="animate-spin text-gray-400" />
          </div>
        ) : hostels.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-300 mx-auto mb-4">
              <Building2 size={32} strokeWidth={1.75} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">No hostels found</h3>
            <p className="text-gray-500 text-sm mt-2">Try adjusting your search or check back later.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50/80 border-b border-gray-100">
                <tr>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Hostel</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Location</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Rooms</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Rating</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Status</th>
                  <th className="text-right py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {hostels.map(h => (
                  <tr key={h.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-100">
                          {h.image ? (
                            <img src={h.image} alt={h.hostel_name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                              <Bed size={18} />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{h.hostel_name}</p>
                          <p className="text-xs text-gray-400">GHS {h.price_per_month}/mo</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <MapPin size={14} className="text-gray-400" />
                        {h.city}{h.area ? `, ${h.area}` : ''}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-600">{h.rooms_count ?? 0}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1 text-gray-700 font-semibold">
                        <Star size={14} className="text-yellow-500 fill-yellow-500" />
                        {h.reviews_avg_rating ? Number(h.reviews_avg_rating).toFixed(1) : '—'}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col gap-1.5">
                        <StatusBadge status={h.is_verified ? 'verified' : 'unverified'} />
                        <StatusBadge status={h.is_active !== false ? 'active' : 'inactive'} />
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {!h.is_verified && (
                          <button
                            onClick={() => handleVerify(h)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                          >
                            <CheckCircle size={14} /> Verify
                          </button>
                        )}
                        <button
                          onClick={() => handleSuspend(h)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${h.is_active === false ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
                        >
                          {h.is_active === false ? <><CheckCircle size={14} /> Activate</> : <><Ban size={14} /> Suspend</>}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && meta.last_page > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
            <span>Page {meta.current_page} of {meta.last_page}</span>
            <div className="flex items-center gap-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft size={18} />
              </button>
              {pageNumbers().map((p, idx) => (
                p === '...' ? (
                  <span key={idx} className="px-2 text-gray-400">...</span>
                ) : (
                  <button
                    key={idx}
                    onClick={() => setPage(p as number)}
                    className={`w-9 h-9 rounded-lg font-semibold transition-colors ${
                      page === p ? 'bg-krib text-white' : 'hover:bg-gray-100 text-gray-600'
                    }`}
                  >
                    {p}
                  </button>
                )
              ))}
              <button
                disabled={page >= meta.last_page}
                onClick={() => setPage(p => p + 1)}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
