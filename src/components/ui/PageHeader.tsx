import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'

interface PageHeaderProps {
  title: string
  description?: string
  action?: {
    label: string
    to?: string
    onClick?: () => void
    icon?: LucideIcon
  }
}

export default function PageHeader({ title, description, action }: PageHeaderProps) {
  const ActionIcon = action?.icon

  const actionClass =
    'inline-flex items-center justify-center gap-2 bg-krib hover:bg-krib-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-krib/25 hover:shadow-md hover:shadow-krib/30'

  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">{title}</h1>
        {description && <p className="text-gray-500 text-sm mt-1.5 max-w-xl">{description}</p>}
      </div>
      {action && (
        action.to ? (
          <Link to={action.to} className={actionClass}>
            {ActionIcon && <ActionIcon size={18} />}
            {action.label}
          </Link>
        ) : (
          <button type="button" onClick={action.onClick} className={actionClass}>
            {ActionIcon && <ActionIcon size={18} />}
            {action.label}
          </button>
        )
      )}
    </div>
  )
}
