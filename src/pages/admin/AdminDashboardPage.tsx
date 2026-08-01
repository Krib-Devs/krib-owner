import { useEffect, useState } from 'react'
import { Users, Building2, CalendarCheck, MessageSquare, TrendingUp, ShieldCheck, Star } from 'lucide-react'
import { adminDashboardService } from '../../../services/api'
import { StatBarChart, ReviewDoughnutChart } from '../../components/ui/ChartCard'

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
    { label: 'Total Students', value: stats.students?.total ?? '0', icon: Users, color: 'from-blue-500 to-blue-600' },
    { label: 'Hostel Owners', value: stats.hostel_owners?.total ?? '0', icon: ShieldCheck, color: 'from-purple-500 to-purple-600' },
    { label: 'Total Hostels', value: stats.hostels?.total ?? '0', icon: Building2, color: 'from-krib to-orange-500' },
    { label: 'Total Bookings', value: stats.bookings?.total ?? '0', icon: CalendarCheck, color: 'from-green-500 to-green-600' },
    { label: 'Pending Bookings', value: stats.bookings?.pending ?? '0', icon: TrendingUp, color: 'from-yellow-500 to-yellow-600' },
    { label: 'Total Reviews', value: stats.reviews?.total ?? '0', icon: MessageSquare, color: 'from-pink-500 to-pink-600' },
  ] : []

  const overviewValues = [
    stats?.students?.total ?? 0,
    stats?.hostel_owners?.total ?? 0,
    stats?.hostels?.total ?? 0,
    stats?.bookings?.total ?? 0,
    stats?.reviews?.total ?? 0,
  ]

  const reviewAverage = Number(stats?.reviews?.average_rating ?? 0)
  const reviewTotal = Number(stats?.reviews?.total ?? 0)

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

      {!loading && stats && (
        <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] gap-6">
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500">Platform snapshot</p>
                <h2 className="text-xl font-black text-gray-900">Growth overview</h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-600">
                <TrendingUp size={16} />
                Live overview
              </div>
            </div>
            <StatBarChart data={overviewValues} title="Platform Metrics" />
          </div>

          <div className="rounded-3xl border border-gray-100 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 p-6 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-300">Reviews & ratings</p>
                <h2 className="text-xl font-black">Customer sentiment</h2>
              </div>
              <div className="rounded-full bg-white/10 p-2">
                <Star size={18} />
              </div>
            </div>
            <div className="mt-6">
              <ReviewDoughnutChart value={reviewAverage} total={reviewTotal || 5} />
            </div>
            <div className="mt-4 text-center text-sm text-slate-300">
              <p className="text-3xl font-black text-white">{reviewAverage.toFixed(1)}</p>
              <p>Average rating across {reviewTotal} reviews</p>
            </div>
          </div>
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
