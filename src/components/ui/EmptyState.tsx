import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: { label: string; to: string }
}

export default function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 sm:p-14 text-center flex flex-col items-center">
      <div className="w-16 h-16 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 mb-5">
        <Icon size={32} strokeWidth={1.75} />
      </div>
      <h3 className="text-lg font-bold text-gray-900">{title}</h3>
      <p className="text-gray-500 text-sm mt-2 max-w-sm leading-relaxed">{description}</p>
      {action && (
        <Link
          to={action.to}
          className="mt-6 inline-flex items-center gap-2 bg-krib hover:bg-krib-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors"
        >
          {action.label}
        </Link>
      )}
    </div>
  )
}
