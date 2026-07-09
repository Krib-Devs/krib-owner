import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, Bed, Star, Plus, Trash2, Loader2, Edit, CheckCircle2, X, Home, Users, Calendar } from 'lucide-react'
import { ownerHostelService, ownerRoomService } from '../../services/api'
import type { Hostel, Room } from '../../types'
import PageHeader from '../components/ui/PageHeader'
import Swal from 'sweetalert2'

const ROOM_TYPES = ['Single', 'Double', 'Triple', 'Quad']

export default function HostelDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [hostel, setHostel] = useState<Hostel | null>(null)
  const [loading, setLoading] = useState(true)

  // Room Form State
  const [showRoomForm, setShowRoomForm] = useState(false)
  const [roomLoading, setRoomLoading] = useState(false)
  const [editingRoomId, setEditingRoomId] = useState<number | null>(null)
  const [roomForm, setRoomForm] = useState({
    room_type: 'Single',
    price_per_month: '',
    price_per_semester: '',
    total_beds: '',
    description: ''
  })
  const [roomFormErrors, setRoomFormErrors] = useState<Record<string, string>>({})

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

  const resetRoomForm = () => {
    setRoomForm({ room_type: 'Single', price_per_month: '', price_per_semester: '', total_beds: '', description: '' })
    setRoomFormErrors({})
    setEditingRoomId(null)
  }

  const validateRoomForm = () => {
    const errors: Record<string, string> = {}
    if (!roomForm.price_per_month || Number(roomForm.price_per_month) <= 0) errors.price_per_month = 'Enter a valid monthly price'
    if (!roomForm.total_beds || Number(roomForm.total_beds) <= 0) errors.total_beds = 'Enter total beds'
    setRoomFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id || !validateRoomForm()) return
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
      resetRoomForm()
      fetchHostel()
    } catch (err: any) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to add room', 'error')
    } finally {
      setRoomLoading(false)
    }
  }

  const startEditRoom = (room: Room) => {
    setEditingRoomId(room.id)
    setRoomForm({
      room_type: room.room_type,
      price_per_month: room.price_per_month.toString(),
      price_per_semester: room.price_per_semester?.toString() || '',
      total_beds: room.total_beds.toString(),
      description: room.description || ''
    })
    setShowRoomForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleUpdateRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingRoomId || !validateRoomForm()) return
    setRoomLoading(true)
    try {
      await ownerRoomService.update(editingRoomId, {
        room_type: roomForm.room_type,
        price_per_month: Number(roomForm.price_per_month),
        price_per_semester: roomForm.price_per_semester ? Number(roomForm.price_per_semester) : undefined,
        total_beds: Number(roomForm.total_beds),
        description: roomForm.description
      })
      Swal.fire('Success!', 'Room updated successfully', 'success')
      setShowRoomForm(false)
      resetRoomForm()
      fetchHostel()
    } catch (err: any) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to update room', 'error')
    } finally {
      setRoomLoading(false)
    }
  }

  const handleDeleteRoom = async (roomId: number) => {
    const result = await Swal.fire({
      title: 'Delete room?',
      text: 'This room and any linked bookings will be affected.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: 'Yes, delete'
    })

    if (result.isConfirmed) {
      try {
        await ownerRoomService.delete(roomId)
        Swal.fire('Deleted', 'Room has been removed.', 'success')
        fetchHostel()
      } catch (err) {
        Swal.fire('Error', 'Failed to delete room.', 'error')
      }
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-krib" size={40} />
      </div>
    )
  }

  if (!hostel) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <Home size={48} className="mx-auto text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-900">Hostel not found</h2>
        <p className="text-gray-500 mt-2 mb-6">We couldn't find the property you're looking for.</p>
        <button onClick={() => navigate('/hostels')} className="bg-krib text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-krib-600 transition">
          Back to Hostels
        </button>
      </div>
    )
  }

  const rooms: Room[] = (hostel as any).rooms || []
  const availableBeds = rooms.reduce((sum, r) => sum + (r.available_beds || 0), 0)
  const totalBeds = rooms.reduce((sum, r) => sum + (r.total_beds || 0), 0)
  const occupancy = totalBeds > 0 ? Math.round(((totalBeds - availableBeds) / totalBeds) * 100) : 0

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/hostels')}
            className="p-2.5 bg-white rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition"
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
        <button
          onClick={() => navigate(`/hostels/${hostel.id}/edit`)}
          className="bg-white border border-gray-200 hover:bg-gray-50 hover:border-gray-300 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <Edit size={18} /> Edit Property
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Hostel Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
            <div className="h-52 bg-gray-100 relative">
              {hostel.image ? (
                <img src={hostel.image} alt={hostel.hostel_name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
                  <Bed size={48} strokeWidth={1.5} />
                  <span className="text-xs font-medium mt-2">No image</span>
                </div>
              )}
              <div className="absolute bottom-3 left-3 flex gap-2">
                {hostel.is_verified && (
                  <span className="inline-flex items-center gap-1 bg-blue-500/90 backdrop-blur text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg shadow-sm">
                    <CheckCircle2 size={11} /> Verified
                  </span>
                )}
                <span className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg shadow-sm backdrop-blur ${hostel.is_active ? 'bg-emerald-500/90 text-white' : 'bg-gray-500/80 text-white'}`}>
                  {hostel.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-1 text-sm font-bold mb-4">
                <Star size={16} className="text-yellow-500 fill-yellow-500" />
                {hostel.reviews_avg_rating ? Number(hostel.reviews_avg_rating).toFixed(1) : 'New'}
                <span className="text-gray-400 font-normal">({hostel.reviews_count || 0} reviews)</span>
              </div>

              <h3 className="text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider">About Property</h3>
              <p className="text-sm text-gray-500 mb-6 leading-relaxed">{hostel.description || 'No description provided.'}</p>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-gray-50 rounded-xl p-3">
                  <Users size={16} className="text-krib mb-1.5" />
                  <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Beds</p>
                  <p className="text-sm font-bold text-gray-900">{availableBeds}/{totalBeds}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <Calendar size={16} className="text-krib mb-1.5" />
                  <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Booked</p>
                  <p className="text-sm font-bold text-gray-900">{occupancy}%</p>
                </div>
              </div>

              <div className="space-y-3 pt-5 border-t border-gray-100">
                {[
                  { label: 'Property Type', value: hostel.property_type },
                  { label: 'Distance from Campus', value: hostel.distance_from_campus },
                  { label: 'Room Types', value: hostel.room_types },
                  { label: 'Base Price', value: `GHS ${hostel.price_per_month}/mo`, highlight: true },
                ].map(item => (
                  <div key={item.label} className="flex justify-between text-sm">
                    <span className="text-gray-500">{item.label}</span>
                    <span className={`font-semibold ${item.highlight ? 'text-krib' : 'text-gray-900'}`}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Rooms Management */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Rooms</h2>
              <p className="text-gray-500 text-sm mt-0.5">Manage room types, pricing and availability.</p>
            </div>
            <button
              onClick={() => {
                if (showRoomForm && editingRoomId) resetRoomForm()
                setShowRoomForm(!showRoomForm)
              }}
              className="bg-krib hover:bg-krib-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm shadow-krib/20"
            >
              {showRoomForm ? <><X size={16} /> Close</> : <><Plus size={16} /> Add Room Type</>}
            </button>
          </div>

          {showRoomForm && (
            <form
              onSubmit={editingRoomId ? handleUpdateRoom : handleAddRoom}
              className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-slide-down space-y-4"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-gray-900">{editingRoomId ? 'Edit Room' : 'Add New Room'}</h3>
                {editingRoomId && (
                  <button type="button" onClick={resetRoomForm} className="text-xs font-semibold text-gray-400 hover:text-gray-600">
                    Cancel edit
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Room Type</label>
                  <select
                    required
                    value={roomForm.room_type}
                    onChange={e => setRoomForm({ ...roomForm, room_type: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 bg-gray-50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all"
                  >
                    {ROOM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Total Beds</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={roomForm.total_beds}
                    onChange={e => setRoomForm({ ...roomForm, total_beds: e.target.value })}
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm text-gray-900 bg-gray-50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all ${roomFormErrors.total_beds ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                  />
                  {roomFormErrors.total_beds && <p className="text-xs text-red-500 mt-1">{roomFormErrors.total_beds}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Price Per Month (GHS)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={roomForm.price_per_month}
                    onChange={e => setRoomForm({ ...roomForm, price_per_month: e.target.value })}
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm text-gray-900 bg-gray-50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all ${roomFormErrors.price_per_month ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                  />
                  {roomFormErrors.price_per_month && <p className="text-xs text-red-500 mt-1">{roomFormErrors.price_per_month}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Price Per Semester (GHS, Optional)</label>
                  <input
                    type="number"
                    min="0"
                    value={roomForm.price_per_semester}
                    onChange={e => setRoomForm({ ...roomForm, price_per_semester: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 bg-gray-50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Description (Optional)</label>
                  <input
                    type="text"
                    value={roomForm.description}
                    onChange={e => setRoomForm({ ...roomForm, description: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 bg-gray-50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowRoomForm(false); resetRoomForm() }}
                  className="px-4 py-2 text-sm font-semibold text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={roomLoading}
                  className="bg-gray-900 hover:bg-black text-white px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors disabled:opacity-70"
                >
                  {roomLoading ? <Loader2 size={16} className="animate-spin" /> : <>{editingRoomId ? 'Save Changes' : 'Add Room'}</>}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rooms.length === 0 ? (
              <div className="md:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-gray-500">
                <Bed size={40} className="mx-auto mb-3 text-gray-300" />
                <p className="font-semibold text-gray-900">No rooms added yet</p>
                <p className="text-sm mt-1">Add a room type to start accepting bookings.</p>
              </div>
            ) : (
              rooms.map((room) => {
                const pct = room.total_beds > 0 ? Math.round(((room.total_beds - room.available_beds) / room.total_beds) * 100) : 0
                return (
                  <div key={room.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-gray-900">{room.room_type} Room</h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${room.available_beds > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                            {room.available_beds > 0 ? 'Available' : 'Full'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 line-clamp-2">{room.description || 'No description provided.'}</p>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => startEditRoom(room)}
                          className="w-8 h-8 rounded-lg bg-gray-50 text-gray-500 flex items-center justify-center hover:bg-krib-50 hover:text-krib transition-colors"
                          title="Edit Room"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteRoom(room.id)}
                          className="w-8 h-8 rounded-lg bg-gray-50 text-gray-500 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-colors"
                          title="Delete Room"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between text-xs font-semibold text-gray-500 mb-1.5">
                          <span>Occupancy</span>
                          <span>{room.total_beds - room.available_beds}/{room.total_beds} beds</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${pct >= 90 ? 'bg-red-500' : pct >= 60 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-end justify-between pt-2 border-t border-gray-100">
                        <div>
                          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Monthly</p>
                          <p className="text-lg font-extrabold text-krib">GHS {room.price_per_month}</p>
                        </div>
                        {room.price_per_semester ? (
                          <div className="text-right">
                            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Semester</p>
                            <p className="text-sm font-bold text-gray-900">GHS {room.price_per_semester}</p>
                          </div>
                        ) : (
                          <div className="text-right">
                            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Semester</p>
                            <p className="text-sm font-bold text-gray-400">—</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
