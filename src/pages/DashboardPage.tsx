import { useEffect, useState } from 'react'
import { Building2, CalendarCheck, TrendingUp, DollarSign, Sparkles } from 'lucide-react'
import { ownerDashboardService } from '../../services/api'
import type { DashboardStats } from '../types'
import { StatBarChart, ReviewDoughnutChart } from '../components/ui/ChartCard'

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
    { label: 'Total Bookings', value: stats?.bookings?.total || 0, icon: CalendarCheck, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Confirmed', value: stats?.bookings?.confirmed || 0, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: 'Pending', value: stats?.bookings?.pending || 0, icon: Sparkles, color: 'text-orange-600', bg: 'bg-orange-100' },
  ]

  const bookingBarData = [
    stats?.bookings?.pending || 0,
    stats?.bookings?.confirmed || 0,
    stats?.bookings?.completed || 0,
  ]

  const reviewAverage = Number(stats?.reviews?.average_rating ?? 0)
  const reviewTotal = Number(stats?.reviews?.total ?? 0)
  const revenueTotal = Number(stats?.revenue?.total ?? 0)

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

      <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-6 mt-8">
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-500">Performance</p>
              <h3 className="text-lg font-bold text-gray-900">Booking status</h3>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1 text-sm font-semibold text-violet-600">
              <Sparkles size={16} />
              Trending
            </div>
          </div>
          <StatBarChart data={bookingBarData} title="Booking Status" />
        </div>

        <div className="rounded-3xl border border-gray-100 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 p-6 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-300">Revenue & reviews</p>
              <h3 className="text-lg font-bold">Property health</h3>
            </div>
            <div className="rounded-full bg-white/10 p-2">
              <DollarSign size={18} />
            </div>
          </div>
          <div className="mt-6">
            <ReviewDoughnutChart value={reviewAverage} total={reviewTotal || 5} />
          </div>
          <div className="mt-4 text-center text-sm text-slate-300">
            <p className="text-3xl font-black text-white">GHS {revenueTotal.toFixed(2)}</p>
            <p className="mt-1">{reviewAverage.toFixed(1)} average rating from {reviewTotal} reviews</p>
          </div>
        </div>
      </div>

      {stats?.recent_bookings && stats.recent_bookings.length > 0 && (
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-500">Recent activity</p>
              <h3 className="text-lg font-bold text-gray-900">Latest bookings</h3>
            </div>
          </div>
          <div className="space-y-3">
            {stats.recent_bookings.map((booking) => (
              <div key={booking.id} className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3">
                <div>
                  <p className="font-semibold text-gray-900">{booking.student?.name || 'Guest'}</p>
                  <p className="text-sm text-gray-500">{booking.hostel?.hostel_name || 'Property'} • {booking.room?.room_type || 'Room'}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{booking.status}</p>
                  <p className="text-sm text-gray-500">{booking.created_at ? new Date(booking.created_at).toLocaleDateString() : ''}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
