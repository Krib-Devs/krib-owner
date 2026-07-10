import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck, Loader2 } from 'lucide-react'
import { adminAuthService } from '../../../services/api'
import { useAuth } from '../../context/AuthContext'
import Swal from 'sweetalert2'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { token, role, setToken, setUser, setRole } = useAuth()

  useEffect(() => {
    if (token && role === 'admin') {
      navigate('/krib-admin', { replace: true })
    }
  }, [token, role, navigate])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await adminAuthService.login({ email, password })
      const data = res.data.data || res.data

      setToken(data.token)
      setRole('admin')
      setUser(data.admin)
      localStorage.setItem('krib_admin_user', JSON.stringify(data.admin))
      Swal.fire({
        icon: 'success',
        title: 'Login Successful',
        text: 'Welcome to the Krib Admin Portal!',
        timer: 2000,
        showConfirmButton: false,
      })
      navigate('/krib-admin')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden animate-slide-up">
        
        <div className="p-8 text-center bg-gray-900 border-b border-gray-800">
          <div className="w-16 h-16 bg-white/10 rounded-2xl mx-auto flex items-center justify-center mb-4">
            <ShieldCheck size={32} className="text-white" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Admin Portal</h2>
          <p className="text-gray-400 text-sm mt-1">Sign in to access Krib system settings</p>
        </div>

        <div className="p-8">
          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm mb-6 border border-red-100/50 flex items-center gap-2">
              <span className="font-bold">Error:</span> {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Admin Email</label>
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50 focus:bg-white focus:border-gray-900 focus:ring-4 focus:ring-gray-900/10 outline-none transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Password</label>
              <input required type="password" value={password} onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50 focus:bg-white focus:border-gray-900 focus:ring-4 focus:ring-gray-900/10 outline-none transition-all" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-gray-900 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-colors disabled:opacity-70 mt-4">
              {loading ? <Loader2 size={20} className="animate-spin" /> : 'Sign In as Admin'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
