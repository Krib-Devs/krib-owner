import { Outlet, Navigate, Link, useLocation } from 'react-router-dom'
import { Home, Users, Building2, CalendarCheck, MessageSquare, LogOut, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { adminAuthService } from '../../services/api'

export default function AdminLayout() {
  const { user, role, token, loading, setToken, setUser, setRole } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 size={32} className="animate-spin text-gray-400" />
      </div>
    )
  }

  if (!token || !user || role !== 'admin') {
    return <Navigate to="/krib-admin/login" replace />
  }

  const handleLogout = async () => {
    try {
      await adminAuthService.logout()
    } catch { /* ignore */ }
    setToken(null)
    setUser(null)
    setRole(null)
    window.location.href = '/krib-admin/login'
  }

  const navItems = [
    { label: 'Dashboard', path: '/krib-admin', icon: Home, exact: true },
    { label: 'Students', path: '/krib-admin/students', icon: Users },
    { label: 'Hostel Owners', path: '/krib-admin/owners', icon: Users },
    { label: 'Hostels', path: '/krib-admin/hostels', icon: Building2 },
    { label: 'Bookings', path: '/krib-admin/bookings', icon: CalendarCheck },
    { label: 'Reviews', path: '/krib-admin/reviews', icon: MessageSquare },
    
  ]

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      <aside className="w-64 bg-gray-900 text-white flex flex-col h-full flex-shrink-0">
        <div className="p-6 flex items-center gap-3 border-b border-gray-800">
          <div className="w-10 h-10 bg-krib rounded-xl flex items-center justify-center shadow-lg">
            {/* <ShieldCheck size={24} className="text-white" /> */}
            <img src="/favicon.svg" alt="Krib Logo" width={20} height={20} />
          </div>
          <div>
            <span className="font-black text-xl tracking-tight block leading-tight">KRIB</span>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">Admin Portal</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {navItems.map((item) => {
            const isActive = item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path)

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-krib text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <div className="bg-gray-800 rounded-xl p-4 mb-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold truncate text-white">{user.name}</p>
              <p className="text-xs text-gray-400 truncate">Administrator</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 py-2.5 rounded-xl text-sm font-bold transition-colors"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 h-full overflow-y-auto">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center px-8 sticky top-0 z-10">
          <h2 className="text-sm font-bold text-gray-600 uppercase tracking-widest">Admin Control Panel</h2>
        </header>

        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
