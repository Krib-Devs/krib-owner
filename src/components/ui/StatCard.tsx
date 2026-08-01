import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  trend?: string
  accent?: 'orange' | 'blue' | 'green' | 'purple' | 'amber'
}

const accents = {
  orange: { icon: 'bg-orange-100 text-krib', ring: 'ring-orange-100' },
  blue: { icon: 'bg-blue-100 text-blue-600', ring: 'ring-blue-100' },
  green: { icon: 'bg-emerald-100 text-emerald-600', ring: 'ring-emerald-100' },
  purple: { icon: 'bg-purple-100 text-purple-600', ring: 'ring-purple-100' },
  amber: { icon: 'bg-amber-100 text-amber-600', ring: 'ring-amber-100' },
}

export default function StatCard({ label, value, icon: Icon, trend, accent = 'orange' }: StatCardProps) {
  const style = accents[accent]

  return (
    <div className={`bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow ring-1 ${style.ring}`}>
      <div className="flex items-start justify-between gap-3">
        <div className={`p-2.5 rounded-xl ${style.icon}`}>
          <Icon size={22} strokeWidth={2.25} />
        </div>
        {trend && (
          <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">{trend}</span>
        )}
      </div>
      <p className="text-3xl font-extrabold text-gray-900 mt-4 tabular-nums">{value}</p>
      <p className="text-sm font-medium text-gray-500 mt-1">{label}</p>
    </div>
  )
}
