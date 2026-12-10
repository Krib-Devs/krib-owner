import { Menu, Bell } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

interface HeaderProps {
  onMenuClick: () => void
  title?: string
}

export default function Header({ onMenuClick, title }: HeaderProps) {
  const { user } = useAuth()

  return (
    <header className="sticky top-0 h-16 bg-white/85 backdrop-blur-xl border-b border-gray-200 flex items-center justify-between px-6 z-30">
      <div className="flex items-center gap-4">
        <button
          className="hidden max-md:flex p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition"
          onClick={onMenuClick}
          style={{ display: undefined }}
        >
          <Menu size={22} />
        </button>
        {title && <h1 className="text-lg font-bold text-gray-900">{title}</h1>}
      </div>
      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition">
          <Bell size={20} />
          <span className="absolute top-0.5 right-0.5 w-4.5 h-4.5 rounded-full bg-krib text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
            3
          </span>
        </button>
        <a href='/profile'>
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-krib to-orange-400 text-white flex items-center justify-center font-bold text-sm">
          {user?.name?.charAt(0).toUpperCase() || 'K'}
        </div>
        </a>
      </div>
    </header>
  )
}
