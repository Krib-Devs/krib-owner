import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, Bed, Star, Plus, Trash2, Loader2, Edit } from 'lucide-react'
import { ownerHostelService, ownerRoomService } from '../../services/api'
import type { Hostel, Room } from '../../types'
import Swal from 'sweetalert2'

export default function HostelDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [hostel, setHostel] = useState<Hostel | null>(null)
  const [loading, setLoading] = useState(true)
  
  // Room Form State
  const [showRoomForm, setShowRoomForm] = useState(false)
  const [roomLoading, setRoomLoading] = useState(false)
  const [roomForm, setRoomForm] = useState({
    room_type: 'Single',
    price_per_month: '',
    price_per_semester: '',
    total_beds: '',
    description: ''
  })

  const fetchHostel = () => {
    if (!id) return
    setLoading(true)
    ownerHostelService.getById(id)
      .then(res => setHostel(res.data.data || res.data))
      .catch(() => Swal.fire('Error', 'Failed to load hostel details', 'error'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchHostel()
  }, [id])

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id) return
    setRoomLoading(true)
    try {
      await ownerRoomService.create(id, {
        ...roomForm,
        price_per_month: Number(roomForm.price_per_month),
        price_per_semester: roomForm.price_per_semester ? Number(roomForm.price_per_semester) : undefined,
        total_beds: Number(roomForm.total_beds)
      })
      Swal.fire('Success!', 'Room added successfully', 'success')
      setShowRoomForm(false)
      setRoomForm({ room_type: 'Single', price_per_month: '', price_per_semester: '', total_beds: '', description: '' })
      fetchHostel()
    } catch (err: any) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to add room', 'error')
    } finally {
      setRoomLoading(false)
    }
  }

  const handleDeleteRoom = async (roomId: number) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: 'Yes, delete it!'
    })

    if (result.isConfirmed) {
      try {
        await ownerRoomService.delete(roomId)
        Swal.fire('Deleted!', 'Room has been deleted.', 'success')
        fetchHostel()
      } catch (err) {
        Swal.fire('Error!', 'Failed to delete room.', 'error')
      }
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-krib" size={40} /></div>
  }

  if (!hostel) {
    return <div className="text-center text-gray-500 py-12">Hostel not found.</div>
  }

  const rooms: Room[] = (hostel as any).rooms || []

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/hostels')}
            className="p-2 bg-white rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 transition"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{hostel.hostel_name}</h1>
            <p className="text-gray-500 text-sm mt-0.5 flex items-center gap-1">
              <MapPin size={14} /> {hostel.city}, {hostel.area}
            </p>
          </div>
        </div>
        <button onClick={() => navigate(`/hostels/${hostel.id}/edit`)} className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors">
          <Edit size={18} /> Edit Property
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Hostel Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
            <div className="h-48 bg-gray-100">
              {hostel.image ? (
                <img src={hostel.image} alt={hostel.hostel_name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400"><Bed size={40} /></div>
              )}
            </div>
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <span className={`text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider ${hostel.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {hostel.is_active ? 'Active' : 'Inactive'}
                </span>
                <div className="flex items-center gap-1 text-sm font-bold">
                  <Star size={16} className="text-yellow-500 fill-yellow-500" />
                  {hostel.reviews_avg_rating ? Number(hostel.reviews_avg_rating).toFixed(1) : 'New'}
                </div>
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-2">About Property</h3>
              <p className="text-sm text-gray-500 mb-4">{hostel.description}</p>
              
              <div className="space-y-3 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Property Type</span>
                  <span className="font-semibold text-gray-900">{hostel.property_type}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Distance from Campus</span>
                  <span className="font-semibold text-gray-900">{hostel.distance_from_campus}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Total Beds</span>
                  <span className="font-semibold text-gray-900">{hostel.total_beds_available}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Base Price</span>
                  <span className="font-semibold text-krib">GHS {hostel.price_per_month}/mo</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Rooms Management */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Rooms Management</h2>
            <button onClick={() => setShowRoomForm(!showRoomForm)} className="bg-krib hover:bg-krib-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors">
              <Plus size={16} /> Add Room Type
            </button>
          </div>

          {showRoomForm && (
            <form onSubmit={handleAddRoom} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-slide-down space-y-4">
              <h3 className="font-bold text-gray-900 mb-2">Add New Room</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Room Type</label>
                  <select required value={roomForm.room_type} onChange={e => setRoomForm({...roomForm, room_type: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50 focus:bg-white focus:border-krib outline-none">
                    {['Single', 'Double', 'Triple', 'Quad'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Total Beds</label>
                  <input required type="number" min="1" value={roomForm.total_beds} onChange={e => setRoomForm({...roomForm, total_beds: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50 focus:bg-white focus:border-krib outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Price Per Month (GHS)</label>
                  <input required type="number" min="0" value={roomForm.price_per_month} onChange={e => setRoomForm({...roomForm, price_per_month: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50 focus:bg-white focus:border-krib outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Price Per Semester (GHS, Optional)</label>
                  <input type="number" min="0" value={roomForm.price_per_semester} onChange={e => setRoomForm({...roomForm, price_per_semester: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50 focus:bg-white focus:border-krib outline-none" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Description (Optional)</label>
                  <input type="text" value={roomForm.description} onChange={e => setRoomForm({...roomForm, description: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50 focus:bg-white focus:border-krib outline-none" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowRoomForm(false)} className="px-4 py-2 text-sm font-semibold text-gray-500 hover:text-gray-700">Cancel</button>
                <button type="submit" disabled={roomLoading} className="bg-gray-900 hover:bg-black text-white px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors disabled:opacity-70">
                  {roomLoading ? <Loader2 size={16} className="animate-spin" /> : 'Save Room'}
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {rooms.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Bed size={32} className="mx-auto mb-3 text-gray-300" />
                <p>No rooms added yet. Add a room to start accepting bookings.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {rooms.map((room) => (
                  <div key={room.id} className="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-gray-900">{room.room_type} Room</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                          {room.available_beds} / {room.total_beds} Beds Available
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">{room.description || 'No description provided.'}</p>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-sm font-bold text-krib">GHS {room.price_per_month}<span className="text-xs text-gray-400 font-normal">/mo</span></p>
                        {room.price_per_semester && <p className="text-xs text-gray-500">GHS {room.price_per_semester}/sem</p>}
                      </div>
                      <button onClick={() => handleDeleteRoom(room.id)} className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors" title="Delete Room">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
