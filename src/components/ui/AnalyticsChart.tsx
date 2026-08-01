
type BarChartItem = {
  label: string
  value: number
  color: string
  maxValue: number
}

export function ProgressRing({
  value,
  label,
  sublabel,
  colorClass,
}: {
  value: number
  label: string
  sublabel: string
  colorClass: string
}) {
  const safeValue = Math.min(100, Math.max(0, value))
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (safeValue / 100) * circumference

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-28 w-28 items-center justify-center">
        <svg className="h-28 w-28 -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={radius} stroke="#e5e7eb" strokeWidth="12" fill="none" />
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={colorClass}
          />
        </svg>
        <div className="absolute text-center">
          <p className="text-2xl font-black text-gray-900">{label}</p>
          <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-gray-400">{sublabel}</p>
        </div>
      </div>
    </div>
  )
}

export function SimpleBarChart({ data }: { data: BarChartItem[] }) {
  return (
    <div className="space-y-4">
      {data.map((item) => {
        const width = item.maxValue > 0 ? Math.max(8, (item.value / item.maxValue) * 100) : 0

        return (
          <div key={item.label}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="font-medium text-gray-600">{item.label}</span>
              <span className="font-semibold text-gray-900">{item.value}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
              <div className={`h-full rounded-full ${item.color}`} style={{ width: `${width}%` }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
