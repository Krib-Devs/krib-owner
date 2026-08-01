import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

export function StatBarChart({ data, title }: { data: number[]; title: string }) {
  const labels = ['Students', 'Owners', 'Hostels', 'Bookings', 'Reviews']
  const chartData = {
    labels,
    datasets: [{
      label: title,
      data,
      backgroundColor: ['#2563eb', '#7c3aed', '#f97316', '#10b981', '#ec4899'],
      borderRadius: 8,
      maxBarThickness: 40,
    }],
  }

  return (
    <div className="h-72">
      <Bar
        data={chartData}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { enabled: true },
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { color: '#6b7280' },
              grid: { color: 'rgba(15, 23, 42, 0.06)' },
            },
            x: {
              ticks: { color: '#6b7280' },
              grid: { display: false },
            },
          },
        }}
      />
    </div>
  )
}

export function ReviewDoughnutChart({ value, total }: { value: number; total: number }) {
  const chartData = {
    labels: ['Average rating', 'Remaining'],
    datasets: [{
      data: [value, Math.max(total - value, 0)],
      backgroundColor: ['#f59e0b', '#e5e7eb'],
      borderWidth: 0,
      hoverOffset: 4,
    }],
  }

  return (
    <div className="h-56">
      <Doughnut
        data={chartData}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: {
            legend: { position: 'bottom', labels: { color: '#6b7280' } },
          },
        }}
      />
    </div>
  )
}
