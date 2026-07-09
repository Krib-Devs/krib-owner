import React, { useEffect, useState } from 'react'
import { Building2, Users, CalendarCheck, TrendingUp, DollarSign } from 'lucide-react'
import { ownerDashboardService } from '../../services/api'
import type { DashboardStats } from '../../types'

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ownerDashboardService.stats()
      .then(res => setStats(res.data.data || res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="skeleton h-32 rounded-2xl w-full" />
        ))}
      </div>
    )
  }

  const statCards = [
    { label: 'Total Hostels', value: stats?.total_hostels || 0, icon: Building2, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Total Rooms', value: stats?.total_rooms || 0, icon: Users, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'Active Bookings', value: stats?.confirmed_bookings || 0, icon: CalendarCheck, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Pending Requests', value: stats?.pending_bookings || 0, icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-100' },
  ]

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Overview</h1>
        <p className="text-gray-500 text-sm mt-1">Here is what's happening with your properties today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={stat.color} size={24} />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm font-medium">{stat.label}</h3>
            <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Placeholder for Recent Activity or Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm min-h-[300px]">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Revenue Overview</h3>
          <div className="flex items-center justify-center h-full text-gray-400">Chart coming soon</div>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm min-h-[300px]">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Recent Bookings</h3>
          <div className="space-y-4">
            <div className="text-sm text-gray-500 text-center mt-10">No recent bookings found.</div>
          </div>
        </div>
      </div>
    </div>
  )
}
