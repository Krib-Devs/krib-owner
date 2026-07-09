const variants: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  inactive: 'bg-gray-100 text-gray-600 ring-gray-500/10',
  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  rejected: 'bg-red-50 text-red-700 ring-red-600/20',
  cancelled: 'bg-gray-100 text-gray-600 ring-gray-500/10',
  verified: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  unverified: 'bg-amber-50 text-amber-700 ring-amber-600/20',
}

interface StatusBadgeProps {
  status: string
  label?: string
}

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  const key = status.toLowerCase()
  const classes = variants[key] || variants.inactive

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset ${classes}`}>
      {label || status}
    </span>
  )
}
