import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Building2, CalendarCheck, User, LogOut, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import COLOR from '../../constants/color'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/hostels', icon: Building2, label: 'My Hostels' },
  { to: '/bookings', icon: CalendarCheck, label: 'Bookings' },
  { to: '/profile', icon: User, label: 'Profile' },
]

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { logout, user } = useAuth()

  const handleLogout = async () => {
    await logout()
    window.location.href = '/login'
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 md:hidden animate-fade-in" onClick={onClose} />
      )}

      <aside className={`fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-gray-200 flex flex-col z-50 transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>

        {/* Brand */}
          <a href='/dashboard' >
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-gray-100">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white flex-shrink-0" style={{ background: COLOR.PRIMARY }}>
            <img src="/favicon.svg" alt="Krib Logo" width={20} height={20} />
          </div>
          <span className="text-xl font-extrabold text-gray-900 tracking-tight">Krib</span>
          <button className="ml-auto md:hidden text-gray-400 hover:bg-gray-100 p-1 rounded-lg" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
          </a>

        {/* Nav links */}
        <nav className="flex-1 p-3 flex flex-col gap-0.5 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                ${isActive
                  ? 'bg-krib-light text-krib font-semibold shadow-[inset_3px_0_0_#FF400D]'
                  : 'text-gray-500 hover:bg-krib-light hover:text-krib'}`
              }
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100">
            <a href='/profile'>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-krib to-orange-400 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase() || 'K'}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-gray-900 truncate">{user?.name || 'Owner'}</span>
              <span className="text-xs text-gray-400">Hostel Manager</span>
            </div>
          </div>
            </a>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2.5 w-full px-3.5 py-2.5 text-sm font-medium text-gray-500 rounded-lg hover:bg-red-50 hover:text-red-500 transition-all"
          >
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
