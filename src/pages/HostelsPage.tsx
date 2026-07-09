import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, MapPin, Star, Bed, AlertCircle, Edit, Trash2, Settings } from 'lucide-react'
import { ownerHostelService } from '../../services/api'
import type { Hostel } from '../../types'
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

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation()
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this! All rooms and bookings linked to this hostel will be affected.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: 'Yes, delete it!'
    })

    if (result.isConfirmed) {
      try {
        await ownerHostelService.delete(id)
        Swal.fire({ title: 'Deleted!', text: 'Your hostel has been deleted.', icon: 'success', confirmButtonColor: '#FF400D' })
        fetchHostels()
      } catch (err: any) {
        Swal.fire('Error!', 'Failed to delete hostel.', 'error')
      }
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">My Hostels</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your properties and rooms.</p>
        </div>
        <Link to="/hostels/add" className="bg-krib hover:bg-krib-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm shadow-krib/20">
          <Plus size={18} /> Add Hostel
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <div key={i} className="skeleton h-[350px] rounded-2xl w-full" />)}
        </div>
      ) : hostels.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm flex flex-col items-center justify-center min-h-[400px]">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 mb-4">
            <Bed size={32} />
          </div>
          <h3 className="text-lg font-bold text-gray-900">No hostels yet</h3>
          <p className="text-gray-500 mt-2 mb-6 max-w-sm">You haven't listed any hostels. Add your first property to start receiving bookings.</p>
          <Link to="/hostels/add" className="bg-krib text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 hover:bg-krib-600 transition">
            <Plus size={18} /> List a Property
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hostels.map(hostel => (
            <div key={hostel.id} onClick={() => navigate(`/hostels/${hostel.id}`)} className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col cursor-pointer hover:-translate-y-1">
              <div className="relative h-48 bg-gray-100 overflow-hidden">
                {hostel.image ? (
                  <img src={hostel.image} alt={hostel.hostel_name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Bed size={40} />
                  </div>
                )}
                
                {/* Actions overlay */}
                <div className="absolute top-3 right-3 flex gap-2">
                  <button onClick={(e) => { e.stopPropagation(); navigate(`/hostels/${hostel.id}/edit`) }} className="w-8 h-8 rounded-full bg-white/90 backdrop-blur text-gray-700 flex items-center justify-center shadow-sm hover:text-krib transition-colors" title="Edit Hostel">
                    <Edit size={14} />
                  </button>
                  <button onClick={(e) => handleDelete(e, hostel.id)} className="w-8 h-8 rounded-full bg-white/90 backdrop-blur text-gray-700 flex items-center justify-center shadow-sm hover:text-red-500 transition-colors" title="Delete Hostel">
                    <Trash2 size={14} />
                  </button>
                </div>
                
                <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur text-gray-900 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
                  <Star size={14} className="text-yellow-500 fill-yellow-500" />
                  {hostel.reviews_avg_rating ? Number(hostel.reviews_avg_rating).toFixed(1) : 'New'}
                </div>
              </div>
              
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{hostel.hostel_name}</h3>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-md whitespace-nowrap uppercase tracking-wider
                    ${hostel.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {hostel.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                
                <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-4">
                  <MapPin size={14} className="flex-shrink-0" />
                  <span className="truncate">{hostel.city}, {hostel.area}</span>
                </div>
                
                <div className="mt-auto grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Rooms</p>
                    <p className="text-sm font-bold text-gray-900">{hostel.rooms_count || 0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Price/mo</p>
                    <p className="text-sm font-bold text-krib">GHS {hostel.price_per_month}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
