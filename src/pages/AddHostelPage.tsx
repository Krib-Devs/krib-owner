import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Loader2, Plus } from 'lucide-react'
import { ownerHostelService } from '../../services/api'
import Swal from 'sweetalert2'

const CITIES = ['Accra', 'Kumasi', 'Tamale', 'Takoradi', 'Cape Coast', 'Tema', 'Ashaiman', 'Obuasi', 'Sunyani', 'Ho']
const PROPERTY_TYPES = ['Private Hostel', 'University Hall', 'Homestay', 'Apartment', 'Shared Accommodation']
const AMENITIES_LIST = ['WIFI', 'Security', 'Kitchen', 'Study Room', 'Parking', 'Water Tank', 'Laundry', 'CCTV', 'Generator']

export default function AddHostelPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    hostel_name: '',
    description: '',
    city: 'Kumasi',
    property_type: 'Private Hostel',
    amenities: [] as string[],
    area: '',
    university: '',
    distance_from_campus: '',
    room_types: '',
    price_per_month: '',
    total_beds_available: '',
    gps_address: '',
    latitude: '',
    longitude: '',
    images: [] as string[],
  })

  const handleAmenityChange = (amenity: string) => {
    setForm(prev => {
      if (prev.amenities.includes(amenity)) {
        return { ...prev, amenities: prev.amenities.filter(a => a !== amenity) }
      } else {
        return { ...prev, amenities: [...prev.amenities, amenity] }
      }
    })
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach(file => {
      const reader = new FileReader()
      reader.onloadend = () => {
        setForm(prev => ({
          ...prev,
          images: [...prev.images, reader.result as string]
        }))
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index: number) => {
    setForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.images.length === 0) {
      setError('Please upload at least one image.')
      return
    }
    setError('')
    setLoading(true)

    try {
      // Clean up payload by only including optional fields if they have values
      const payload: any = {
        ...form,
        image: form.images[0],
        price_per_month: Number(form.price_per_month),
        total_beds_available: Number(form.total_beds_available),
      }
      
      if (form.latitude) payload.latitude = Number(form.latitude)
      else delete payload.latitude
      
      if (form.longitude) payload.longitude = Number(form.longitude)
      else delete payload.longitude
      
      if (!form.gps_address) delete payload.gps_address
      if (!form.university) delete payload.university

      await ownerHostelService.create(payload)
      
      Swal.fire({
        title: 'Success!',
        text: 'Hostel added successfully.',
        icon: 'success',
        confirmButtonColor: '#FF400D'
      })
      navigate('/hostels')
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.errors
      if (typeof msg === 'object') {
        setError(Object.values(msg).flat().join(', '))
      } else {
        setError(typeof msg === 'string' ? msg : 'Failed to add hostel. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const update = (key: string, val: string | number) => setForm({ ...form, [key]: val })

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate('/hostels')}
          className="p-2 bg-white rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 transition"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Add New Property</h1>
          <p className="text-gray-500 text-sm mt-0.5">Fill in the details below to list a new hostel.</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm border border-red-100/50">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 md:p-8 space-y-8">
          
          {/* Basic Info */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Hostel Name</label>
                <input required type="text" placeholder="e.g. Royal Hostel" value={form.hostel_name} onChange={e => update('hostel_name', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Description</label>
                <textarea required rows={3} placeholder="Describe the property..." value={form.description} onChange={e => update('description', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all resize-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Property Type</label>
                <select required value={form.property_type} onChange={e => update('property_type', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all">
                  {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            
            <div className="mt-6">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Property Images</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {form.images.map((img, i) => (
                  <div key={i} className="relative aspect-video rounded-xl overflow-hidden border border-gray-200 group">
                    <img src={img} alt={`Preview ${i}`} className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeImage(i)} className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      Remove
                    </button>
                  </div>
                ))}
                <label className="aspect-video rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:border-krib hover:text-krib transition-colors cursor-pointer bg-gray-50/50">
                  <Plus size={24} />
                  <span className="text-xs font-semibold mt-2">Upload Images</span>
                  <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          {/* Location Info */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">Location Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">City</label>
                <select required value={form.city} onChange={e => update('city', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all">
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Area</label>
                <input required type="text" placeholder="e.g. Ayeduase" value={form.area} onChange={e => update('area', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Nearby University (Optional)</label>
                <input type="text" placeholder="e.g. KNUST" value={form.university} onChange={e => update('university', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Distance from Campus</label>
                <input required type="text" placeholder="e.g. 10 mins walk" value={form.distance_from_campus} onChange={e => update('distance_from_campus', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">GPS Address (GhanaPostGPS) - Optional</label>
                <input type="text" placeholder="e.g. AK-039-5028" value={form.gps_address} onChange={e => update('gps_address', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Latitude (Optional)</label>
                <input type="number" step="any" placeholder="e.g. 6.6731" value={form.latitude} onChange={e => update('latitude', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Longitude (Optional)</label>
                <input type="number" step="any" placeholder="e.g. -1.5674" value={form.longitude} onChange={e => update('longitude', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
              </div>
            </div>
          </div>

          {/* Capacity & Pricing */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">Capacity & Pricing</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Total Beds Available</label>
                <input required type="number" min="1" placeholder="50" value={form.total_beds_available} onChange={e => update('total_beds_available', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Price Per Month (GHS)</label>
                <input required type="number" min="0" placeholder="1000" value={form.price_per_month} onChange={e => update('price_per_month', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Available Room Types</label>
                <input required type="text" placeholder="e.g. 1 in a room, 2 in a room" value={form.room_types} onChange={e => update('room_types', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">Amenities</h3>
            <div className="flex flex-wrap gap-3">
              {AMENITIES_LIST.map(amenity => {
                const isSelected = form.amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => handleAmenityChange(amenity)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border-1.5 ${
                      isSelected 
                        ? 'bg-krib-100 border-krib text-krib shadow-sm' 
                        : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {amenity}
                  </button>
                )
              })}
            </div>
          </div>

        </div>
        
        <div className="p-6 md:p-8 bg-gray-50 border-t border-gray-100 flex items-center justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-gradient-to-br from-krib to-orange-500 text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-krib/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : <><Save size={20} /> Save Property</>}
          </button>
        </div>
      </form>
    </div>
  )
}
