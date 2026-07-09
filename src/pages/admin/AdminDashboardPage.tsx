import React, { useEffect, useState } from 'react'
import { Users, Building2, CalendarCheck, MessageSquare, TrendingUp, ShieldCheck } from 'lucide-react'
import { adminDashboardService } from '../../../services/api'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminDashboardService.stats()
      .then(res => setStats(res.data.data || res.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false))
  }, [])

  const cards = stats ? [
    { label: 'Total Students', value: stats.total_students ?? '—', icon: Users, color: 'from-blue-500 to-blue-600' },
    { label: 'Hostel Owners', value: stats.total_hostel_owners ?? '—', icon: ShieldCheck, color: 'from-purple-500 to-purple-600' },
    { label: 'Total Hostels', value: stats.total_hostels ?? '—', icon: Building2, color: 'from-krib to-orange-500' },
    { label: 'Total Bookings', value: stats.total_bookings ?? '—', icon: CalendarCheck, color: 'from-green-500 to-green-600' },
    { label: 'Pending Bookings', value: stats.pending_bookings ?? '—', icon: TrendingUp, color: 'from-yellow-500 to-yellow-600' },
    { label: 'Total Reviews', value: stats.total_reviews ?? '—', icon: MessageSquare, color: 'from-pink-500 to-pink-600' },
  ] : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Overview</h1>
        <p className="text-gray-500 text-sm mt-1">Platform-wide statistics and activity.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 bg-gray-200 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {cards.map((card) => (
            <div key={card.label} className={`bg-gradient-to-br ${card.color} text-white rounded-2xl p-6 shadow-lg`}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold opacity-80">{card.label}</span>
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <card.icon size={20} />
                </div>
              </div>
              <p className="text-4xl font-black">{card.value}</p>
            </div>
          ))}
        </div>
      )}

      {!loading && !stats && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 p-5 rounded-2xl text-sm">
          Could not load dashboard statistics. Please ensure the backend is running and your admin token is valid.
        </div>
      )}
    </div>
  )
}
