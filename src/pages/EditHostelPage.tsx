import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Loader2, X, Home, MapPin, DollarSign, Sparkles, ImageIcon, CheckCircle2 } from 'lucide-react'
import { ownerHostelService } from '../../services/api'
import Swal from 'sweetalert2'

const CITIES = ['Accra', 'Kumasi', 'Tamale', 'Takoradi', 'Cape Coast', 'Tema', 'Ashaiman', 'Obuasi', 'Sunyani', 'Ho']
const PROPERTY_TYPES = ['Private Hostel', 'University Hall', 'Homestay', 'Apartment', 'Shared Accommodation']
const AMENITIES_LIST = ['WIFI', 'Security', 'Kitchen', 'Study Room', 'Parking', 'Water Tank', 'Laundry', 'CCTV', 'Generator']

interface FormErrors {
  [key: string]: string
}

export default function EditHostelPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [errors, setErrors] = useState<FormErrors>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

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
    is_active: true
  })

  useEffect(() => {
    if (id) {
      setFetching(true)
      ownerHostelService.getById(id)
        .then(res => {
          const data = res.data.data || res.data
          setForm({
            ...data,
            price_per_month: data.price_per_month?.toString() || '',
            total_beds_available: data.total_beds_available?.toString() || '',
            amenities: typeof data.amenities === 'string' ? JSON.parse(data.amenities) : data.amenities || [],
            university: data.university || '',
            gps_address: data.gps_address || '',
            latitude: data.latitude ? data.latitude.toString() : '',
            longitude: data.longitude ? data.longitude.toString() : '',
            images: data.image ? [data.image] : []
          })
        })
        .catch(() => Swal.fire('Error', 'Failed to load hostel data.', 'error'))
        .finally(() => setFetching(false))
    }
  }, [id])

  const validate = (): boolean => {
    const next: FormErrors = {}
    if (!form.hostel_name.trim()) next.hostel_name = 'Hostel name is required'
    if (!form.description.trim()) next.description = 'Description is required'
    if (!form.area.trim()) next.area = 'Area is required'
    if (!form.distance_from_campus.trim()) next.distance_from_campus = 'Distance is required'
    if (!form.room_types.trim()) next.room_types = 'Room types are required'
    if (!form.price_per_month || Number(form.price_per_month) <= 0) next.price_per_month = 'Enter a valid price'
    if (!form.total_beds_available || Number(form.total_beds_available) <= 0) next.total_beds_available = 'Enter total beds'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleBlur = (key: string) => setTouched(prev => ({ ...prev, [key]: true }))

  const handleAmenityChange = (amenity: string) => {
    setForm(prev => {
      if (prev.amenities.includes(amenity)) {
        return { ...prev, amenities: prev.amenities.filter(a => a !== amenity) }
      }
      return { ...prev, amenities: [...prev.amenities, amenity] }
    })
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return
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
    if (!id) return
    setTouched(Object.keys(form).reduce((acc, k) => ({ ...acc, [k]: true }), {}))
    if (!validate()) {
      const firstError = document.querySelector('[data-error="true"]')
      firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    setLoading(true)

    try {
      const payload: any = {
        ...form,
        image: form.images.length > 0 ? form.images[0] : '',
        price_per_month: Number(form.price_per_month),
        total_beds_available: Number(form.total_beds_available),
      }

      if (form.latitude) payload.latitude = Number(form.latitude)
      else delete payload.latitude

      if (form.longitude) payload.longitude = Number(form.longitude)
      else delete payload.longitude

      if (!form.gps_address) delete payload.gps_address
      if (!form.university) delete payload.university
      delete payload.images

      await ownerHostelService.update(id, payload)

      Swal.fire({
        title: 'Updated!',
        text: 'Hostel updated successfully.',
        icon: 'success',
        confirmButtonColor: '#FF400D'
      })
      navigate('/hostels')
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.errors
      if (typeof msg === 'object') {
        setErrors(prev => ({ ...prev, general: Object.values(msg).flat().join(', ') }))
      } else {
        setErrors(prev => ({ ...prev, general: typeof msg === 'string' ? msg : 'Failed to update hostel.' }))
      }
    } finally {
      setLoading(false)
    }
  }

  const update = (key: string, val: string | number | boolean) => {
    setForm(prev => ({ ...prev, [key]: val }))
    if (errors[key]) setErrors(prev => { const n = { ...prev }; delete n[key]; return n })
  }

  const inputClass = (key: string) =>
    `w-full px-4 py-3 rounded-xl border text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all ${
      errors[key] && touched[key] ? 'border-red-300 bg-red-50/50' : 'border-gray-200'
    }`

  const SectionTitle = ({ icon: Icon, title, step }: { icon: any, title: string, step: number }) => (
    <div className="flex items-center gap-3 mb-5">
      <div className="w-8 h-8 rounded-lg bg-krib-50 text-krib flex items-center justify-center font-extrabold text-sm">
        {step}
      </div>
      <div className="flex items-center gap-2">
        <Icon size={18} className="text-krib" />
        <h3 className="text-base font-bold text-gray-900">{title}</h3>
      </div>
    </div>
  )

  if (fetching) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <div className="skeleton w-10 h-10 rounded-xl" />
          <div className="space-y-2">
            <div className="skeleton h-7 w-48" />
            <div className="skeleton h-4 w-32" />
          </div>
        </div>
        <div className="skeleton h-[600px] rounded-2xl w-full" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-10">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/hostels')}
          className="p-2.5 bg-white rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Edit Property</h1>
          <p className="text-gray-500 text-sm mt-0.5">Update details for {form.hostel_name}</p>
        </div>
      </div>

      {errors.general && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm border border-red-100 flex items-start gap-2">
          <span className="mt-0.5">•</span>
          {errors.general}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 md:p-8 space-y-10">

          {/* Visibility */}
          <div className="flex items-center justify-between gap-4 bg-gray-50/70 rounded-2xl p-4 border border-gray-100">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Listing Visibility</h3>
              <p className="text-xs text-gray-500 mt-0.5">Inactive hostels are hidden from students.</p>
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <span className={`text-sm font-bold ${form.is_active ? 'text-emerald-600' : 'text-gray-500'}`}>
                {form.is_active ? 'Active' : 'Inactive'}
              </span>
              <div className={`w-12 h-6 rounded-full relative transition-colors ${form.is_active ? 'bg-krib' : 'bg-gray-300'}`}>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={form.is_active}
                  onChange={e => update('is_active', e.target.checked)}
                />
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${form.is_active ? 'translate-x-7' : 'translate-x-1'}`} />
              </div>
            </label>
          </div>

          {/* Basic Info */}
          <section>
            <SectionTitle icon={Home} title="Basic Information" step={1} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2" data-error={!!errors.hostel_name && touched.hostel_name}>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Hostel Name</label>
                <input
                  required
                  type="text"
                  value={form.hostel_name}
                  onChange={e => update('hostel_name', e.target.value)}
                  onBlur={() => handleBlur('hostel_name')}
                  className={inputClass('hostel_name')}
                />
                {errors.hostel_name && touched.hostel_name && <p className="text-xs text-red-500 mt-1.5">{errors.hostel_name}</p>}
              </div>
              <div className="md:col-span-2" data-error={!!errors.description && touched.description}>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Description</label>
                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={e => update('description', e.target.value)}
                  onBlur={() => handleBlur('description')}
                  className={`${inputClass('description')} resize-none`}
                />
                <div className="flex items-center justify-between mt-1.5">
                  {errors.description && touched.description ? (
                    <p className="text-xs text-red-500">{errors.description}</p>
                  ) : (
                    <span />
                  )}
                  <span className="text-xs text-gray-400 font-medium">{form.description.length} chars</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Property Type</label>
                <select
                  required
                  value={form.property_type}
                  onChange={e => update('property_type', e.target.value)}
                  className={inputClass('property_type')}
                >
                  {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div className="mt-8">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Property Images</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {form.images.map((img, i) => (
                  <div key={i} className="relative aspect-video rounded-xl overflow-hidden border border-gray-200 group">
                    <img src={img} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={20} />
                    </button>
                    {i === 0 && (
                      <span className="absolute bottom-2 left-2 bg-krib text-white text-[10px] font-bold px-2 py-0.5 rounded-md">Cover</span>
                    )}
                  </div>
                ))}
                <label className="aspect-video rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:border-krib hover:text-krib hover:bg-krib-50/50 transition-all cursor-pointer bg-gray-50/50">
                  <ImageIcon size={24} />
                  <span className="text-xs font-semibold mt-2">Upload</span>
                  <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
              <p className="text-xs text-gray-400 mt-2">First image will be used as the cover photo.</p>
            </div>
          </section>

          {/* Location Info */}
          <section>
            <SectionTitle icon={MapPin} title="Location Details" step={2} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">City</label>
                <select
                  required
                  value={form.city}
                  onChange={e => update('city', e.target.value)}
                  className={inputClass('city')}
                >
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div data-error={!!errors.area && touched.area}>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Area</label>
                <input
                  required
                  type="text"
                  value={form.area}
                  onChange={e => update('area', e.target.value)}
                  onBlur={() => handleBlur('area')}
                  className={inputClass('area')}
                />
                {errors.area && touched.area && <p className="text-xs text-red-500 mt-1.5">{errors.area}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Nearby University (Optional)</label>
                <input
                  type="text"
                  value={form.university}
                  onChange={e => update('university', e.target.value)}
                  className={inputClass('university')}
                />
              </div>
              <div data-error={!!errors.distance_from_campus && touched.distance_from_campus}>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Distance from Campus</label>
                <input
                  required
                  type="text"
                  value={form.distance_from_campus}
                  onChange={e => update('distance_from_campus', e.target.value)}
                  onBlur={() => handleBlur('distance_from_campus')}
                  className={inputClass('distance_from_campus')}
                />
                {errors.distance_from_campus && touched.distance_from_campus && <p className="text-xs text-red-500 mt-1.5">{errors.distance_from_campus}</p>}
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">GPS Address (GhanaPostGPS) - Optional</label>
                <input
                  type="text"
                  value={form.gps_address}
                  onChange={e => update('gps_address', e.target.value)}
                  className={inputClass('gps_address')}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Latitude (Optional)</label>
                <input
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={e => update('latitude', e.target.value)}
                  className={inputClass('latitude')}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Longitude (Optional)</label>
                <input
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={e => update('longitude', e.target.value)}
                  className={inputClass('longitude')}
                />
              </div>
            </div>
          </section>

          {/* Capacity & Pricing */}
          <section>
            <SectionTitle icon={DollarSign} title="Capacity & Pricing" step={3} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div data-error={!!errors.total_beds_available && touched.total_beds_available}>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Total Beds Available</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={form.total_beds_available}
                  onChange={e => update('total_beds_available', e.target.value)}
                  onBlur={() => handleBlur('total_beds_available')}
                  className={inputClass('total_beds_available')}
                />
                {errors.total_beds_available && touched.total_beds_available && <p className="text-xs text-red-500 mt-1.5">{errors.total_beds_available}</p>}
              </div>
              <div data-error={!!errors.price_per_month && touched.price_per_month}>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Price Per Month (GHS)</label>
                <input
                  required
                  type="number"
                  min="0"
                  value={form.price_per_month}
                  onChange={e => update('price_per_month', e.target.value)}
                  onBlur={() => handleBlur('price_per_month')}
                  className={inputClass('price_per_month')}
                />
                {errors.price_per_month && touched.price_per_month && <p className="text-xs text-red-500 mt-1.5">{errors.price_per_month}</p>}
              </div>
              <div data-error={!!errors.room_types && touched.room_types}>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Available Room Types</label>
                <input
                  required
                  type="text"
                  value={form.room_types}
                  onChange={e => update('room_types', e.target.value)}
                  onBlur={() => handleBlur('room_types')}
                  className={inputClass('room_types')}
                />
                {errors.room_types && touched.room_types && <p className="text-xs text-red-500 mt-1.5">{errors.room_types}</p>}
              </div>
            </div>
          </section>

          {/* Amenities */}
          <section>
            <SectionTitle icon={Sparkles} title="Amenities" step={4} />
            <div className="flex flex-wrap gap-3">
              {AMENITIES_LIST.map(amenity => {
                const isSelected = form.amenities.includes(amenity)
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => handleAmenityChange(amenity)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all border flex items-center gap-2 ${
                      isSelected
                        ? 'bg-krib-50 border-krib text-krib shadow-sm'
                        : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {isSelected && <CheckCircle2 size={14} />}
                    {amenity}
                  </button>
                )
              })}
            </div>
          </section>

        </div>

        <div className="p-6 md:p-8 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">Changes will be visible to students immediately.</p>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto bg-gradient-to-br from-krib to-orange-500 text-white px-8 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-krib/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : <><Save size={20} /> Save Changes</>}
          </button>
        </div>
      </form>
    </div>
  )
}
