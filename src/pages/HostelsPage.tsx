import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, MapPin, Star, Bed, Edit, Trash2, TrendingUp, Home, CheckCircle2 } from 'lucide-react'
import { ownerHostelService } from '../../services/api'
import type { Hostel } from '../../types'
import PageHeader from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'
import Swal from 'sweetalert2'

export default function HostelsPage() {
  const [hostels, setHostels] = useState<Hostel[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const fetchHostels = () => {
    setLoading(true)
    ownerHostelService.getAll()
      .then(res => setHostels(res.data.data || res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchHostels()
  }, [])

  const stats = useMemo(() => {
    const total = hostels.length
    const active = hostels.filter(h => h.is_active).length
    const rooms = hostels.reduce((sum, h) => sum + (h.rooms_count || 0), 0)
    const verified = hostels.filter(h => h.is_verified).length
    return { total, active, rooms, verified }
  }, [hostels])

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation()
    const result = await Swal.fire({
      title: 'Delete this property?',
      text: 'All rooms and bookings linked to this hostel will also be affected. This cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: 'Yes, delete it'
    })

    if (result.isConfirmed) {
      try {
        await ownerHostelService.delete(id)
        Swal.fire({ title: 'Deleted', text: 'Your hostel has been removed.', icon: 'success', confirmButtonColor: '#FF400D' })
        fetchHostels()
      } catch (err: any) {
        Swal.fire('Error', 'Failed to delete hostel.', 'error')
      }
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-fade-in">
      <PageHeader
        title="My Hostels"
        description="Manage your properties, rooms and availability in one place."
        action={{ label: 'Add Hostel', to: '/hostels/add', icon: Plus }}
      />

      {!loading && hostels.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Properties</p>
            <p className="text-2xl font-extrabold text-gray-900 mt-1">{stats.total}</p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active</p>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">{stats.active}</p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Rooms</p>
            <p className="text-2xl font-extrabold text-gray-900 mt-1">{stats.rooms}</p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Verified</p>
            <p className="text-2xl font-extrabold text-blue-600 mt-1">{stats.verified}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
              <div className="skeleton h-52 w-full" />
              <div className="p-5 space-y-4">
                <div className="skeleton h-5 w-2/3" />
                <div className="skeleton h-4 w-1/2" />
                <div className="flex gap-4 pt-2">
                  <div className="skeleton h-8 w-1/2" />
                  <div className="skeleton h-8 w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : hostels.length === 0 ? (
        <EmptyState
          icon={Home}
          title="No hostels yet"
          description="You haven't listed any hostels. Add your first property to start receiving bookings from students."
          action={{ label: 'List a Property', to: '/hostels/add' }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hostels.map(hostel => (
              <div
                key={hostel.id}
                onClick={() => navigate(`/hostels/${hostel.id}`)}
                className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer hover:-translate-y-1"
              >
                <div className="relative h-52 bg-gray-100 overflow-hidden">
                  {hostel.image ? (
                    <img
                      src={hostel.image}
                      alt={hostel.hostel_name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
                      <Bed size={48} strokeWidth={1.5} />
                      <span className="text-xs font-medium mt-2">No image</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    {hostel.is_verified && (
                      <span className="inline-flex items-center gap-1 bg-blue-500/90 backdrop-blur text-white text-[10px] font-bold px-2 py-1 rounded-lg shadow-sm">
                        <CheckCircle2 size={11} /> Verified
                      </span>
                    )}
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-sm backdrop-blur ${hostel.is_active ? 'bg-emerald-500/90 text-white' : 'bg-gray-500/80 text-white'}`}>
                      {hostel.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/hostels/${hostel.id}/edit`) }}
                      className="w-9 h-9 rounded-full bg-white text-gray-700 flex items-center justify-center shadow-lg hover:text-krib hover:scale-105 transition-all"
                      title="Edit Hostel"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={(e) => handleDelete(e, hostel.id)}
                      className="w-9 h-9 rounded-full bg-white text-gray-700 flex items-center justify-center shadow-lg hover:text-red-500 hover:scale-105 transition-all"
                      title="Delete Hostel"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur text-gray-900 text-xs font-bold px-2.5 py-1.5 rounded-lg shadow-sm flex items-center gap-1">
                    <Star size={14} className="text-yellow-500 fill-yellow-500" />
                    {hostel.reviews_avg_rating ? Number(hostel.reviews_avg_rating).toFixed(1) : 'New'}
                    <span className="text-gray-400 font-normal">({hostel.reviews_count || 0})</span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-lg font-bold text-gray-900 line-clamp-1 mb-1">{hostel.hostel_name}</h3>
                  <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-4">
                    <MapPin size={14} className="flex-shrink-0" />
                    <span className="truncate">{hostel.city}{hostel.area ? `, ${hostel.area}` : ''}</span>
                  </div>

                  <div className="mt-auto grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Rooms</p>
                      <p className="text-sm font-bold text-gray-900 flex items-center gap-1 mt-0.5">
                        <Bed size={14} className="text-krib" /> {hostel.rooms_count || 0}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">From</p>
                      <p className="text-sm font-bold text-krib mt-0.5">GHS {hostel.price_per_month}<span className="text-gray-400 font-normal text-xs">/mo</span></p>
                    </div>
                  </div>

                  {hostel.total_beds_available > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between text-xs font-semibold text-gray-500">
                        <span className="flex items-center gap-1.5"><TrendingUp size={12} /> Total Beds</span>
                        <span className="text-gray-900">{hostel.total_beds_available}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
          ))}
        </div>
      )}
    </div>
  )
}
