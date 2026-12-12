import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left side */}
      <div className="hidden lg:flex flex-col justify-center relative w-[45%] bg-gradient-to-br from-krib via-[#ff6b3d] to-[#ff8f66] text-white p-12 overflow-hidden">
        <div className="absolute top-8 left-12 flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white">
            {/*<Flame size={28} />*/}
            <h1 className="font-extrabold">K</h1>
          </div>
          <span className="text-2xl font-extrabold tracking-tight">Krib</span>
        </div>
        
        <div className="z-10 mt-12">
          <h1 className="text-4xl lg:text-5xl font-extrabold leading-tight mb-4 tracking-tight">
            Manage your hostels<br />
            <span className="opacity-85">effortlessly.</span>
          </h1>
          <p className="text-lg opacity-80 leading-relaxed max-w-sm">
            Dashboard built for hostel owners to track bookings, manage rooms, and grow their business.
          </p>
        </div>

        {/* Floating decorations */}
        <div className="absolute bottom-0 right-0 w-[200px] h-[200px]">
          <span className="absolute w-[120px] h-[120px] -bottom-[30px] -right-[30px] rounded-full bg-white/10 animate-float" />
          <span className="absolute w-[60px] h-[60px] bottom-[80px] right-[60px] rounded-full bg-white/10 animate-float-delay" />
          <span className="absolute w-[40px] h-[40px] bottom-[30px] right-[140px] rounded-full bg-white/10 animate-float-delay-2" />
        </div>
      </div>

      {/* Right side */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md bg-white rounded-2xl p-10 shadow-xl shadow-gray-200/50 border border-gray-100 animate-slide-up">
          <h2 className="text-2xl font-extrabold text-gray-900 mb-1">Welcome back</h2>
          <p className="text-sm text-gray-500 mb-8">Sign in to your hostel manager account</p>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm mb-6 border border-red-100/50">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5" htmlFor="login-email">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5" htmlFor="login-password">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                  className="w-full px-4 py-3 pr-10 rounded-xl border-1.5 border-gray-200 text-sm text-gray-900 bg-gray-50/50 focus:bg-white focus:border-krib focus:ring-4 focus:ring-krib/10 outline-none transition-all"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 p-1 hover:text-gray-600"
                  onClick={() => setShowPw(!showPw)}
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full py-3.5 px-4 bg-gradient-to-br from-krib to-orange-500 text-white font-semibold rounded-xl flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-krib/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none"
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>Sign in <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <p className="text-center mt-8 text-sm text-gray-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-krib hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
