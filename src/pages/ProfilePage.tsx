import React, { useState } from 'react'
import { User, Phone, MapPin, Mail, CreditCard, Shield, Save, Loader2, Key } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ownerProfileService } from '../../services/api'
import Swal from 'sweetalert2'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Profile Form
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone_number: user?.phone_number || '',
    location: user?.location || '',
    ghana_card_number: user?.ghana_card_number || ''
  })

  // Password Form
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    password: '',
    password_confirmation: ''
  })

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await ownerProfileService.update(profileForm)
      await refreshUser()
      Swal.fire({ title: 'Success', text: 'Profile updated successfully!', icon: 'success', confirmButtonColor: '#FF400D' })
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.errors
      setError(typeof msg === 'object' ? Object.values(msg).flat().join(', ') : msg || 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (passwordForm.password !== passwordForm.password_confirmation) {
      setError('New passwords do not match.')
      return
    }
    setLoading(true)
    try {
      await ownerProfileService.changePassword(passwordForm)
      Swal.fire({ title: 'Success', text: 'Password changed successfully!', icon: 'success', confirmButtonColor: '#FF400D' })
      setPasswordForm({ current_password: '', password: '', password_confirmation: '' })
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.errors
      setError(typeof msg === 'object' ? Object.values(msg).flat().join(', ') : msg || 'Failed to change password')
    } finally {
      setLoading(false)
    }
  }


  

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Account Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your personal information and security preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Nav */}
        <div className="w-full md:w-64 flex-shrink-0 space-y-2">
          <button
            onClick={() => { setActiveTab('profile'); setError('') }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'profile' ? 'bg-krib text-white shadow-md shadow-krib/20' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'}`}
          >
            <User size={18} /> Personal Info
          </button>
          <button
            onClick={() => { setActiveTab('security'); setError('') }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'security' ? 'bg-krib text-white shadow-md shadow-krib/20' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'}`}
          >
            <Shield size={18} /> Password & Security
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm mb-6 border border-red-100/50">
              {error}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden animate-fade-in">
              <div className="p-6 md:p-8 border-b border-gray-100 flex items-center gap-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-krib to-orange-400 text-white flex items-center justify-center text-3xl font-bold shadow-md">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
                  <p className="text-sm text-gray-500">Hostel Owner</p>
                  {user?.is_verified ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-green-600 bg-green-100 px-2.5 py-0.5 rounded-full mt-2">
                      <Shield size={12} /> Verified Account
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-100 px-2.5 py-0.5 rounded-full mt-2">
                      <Shield size={12} /> Pending Verification
                    </span>
                  )}
                </div>
              </div>

              <form onSubmit={handleProfileSubmit} className="p-6 md:p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                      <User size={14} /> Full Name
                    </label>
                    <input required type="text" value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                      <Mail size={14} /> Email Address
                    </label>
                    <input required type="email" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                      <Phone size={14} /> Phone Number
                    </label>
                    <input required type="tel" value={profileForm.phone_number} onChange={e => setProfileForm({ ...profileForm, phone_number: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                      <MapPin size={14} /> Location / Business Address
                    </label>
                    <input required type="text" value={profileForm.location} onChange={e => setProfileForm({ ...profileForm, location: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                      <CreditCard size={14} /> Ghana Card Number (Optional)
                    </label>
                    <input type="text" value={profileForm.ghana_card_number} onChange={e => setProfileForm({ ...profileForm, ghana_card_number: e.target.value })} placeholder="GHA-XXXXXXXXX-X"
                      className="w-full px-4 py-2.5 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-gray-100">
                  <button type="submit" disabled={loading} className="bg-gradient-to-br from-krib to-orange-500 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-krib/30 transition-all disabled:opacity-70">
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <><Save size={18} /> Save Changes</>}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden animate-fade-in">
              <div className="p-6 md:p-8 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Key size={20} className="text-krib" /> Change Password
                </h2>
                <p className="text-sm text-gray-500 mt-1">Ensure your account is using a long, random password to stay secure.</p>
              </div>

              <form onSubmit={handlePasswordSubmit} className="p-6 md:p-8 space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Current Password</label>
                  <input required type="password" value={passwordForm.current_password} onChange={e => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                    className="w-full max-w-md px-4 py-2.5 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">New Password</label>
                  <input required type="password" value={passwordForm.password} onChange={e => setPasswordForm({ ...passwordForm, password: e.target.value })} minLength={6}
                    className="w-full max-w-md px-4 py-2.5 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Confirm New Password</label>
                  <input required type="password" value={passwordForm.password_confirmation} onChange={e => setPasswordForm({ ...passwordForm, password_confirmation: e.target.value })} minLength={6}
                    className="w-full max-w-md px-4 py-2.5 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all" />
                </div>

                <div className="flex justify-start pt-4 border-t border-gray-100">
                  <button type="submit" disabled={loading} className="bg-gray-900 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-black transition-colors disabled:opacity-70">
                    {loading ? <Loader2 size={18} className="animate-spin" /> : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
