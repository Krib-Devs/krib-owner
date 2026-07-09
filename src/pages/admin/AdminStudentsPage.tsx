import React, { useEffect, useState, useCallback } from 'react'
import { Search, Ban, CheckCircle, ChevronLeft, ChevronRight, Loader2, User } from 'lucide-react'
import { adminStudentService } from '../../../services/api'
import type { AdminStudent } from '../../types'
import Swal from 'sweetalert2'

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<AdminStudent[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [meta, setMeta] = useState<any>(null)
  const [page, setPage] = useState(1)

  const fetchStudents = useCallback(() => {
    setLoading(true)
    adminStudentService.getAll({ search, page })
      .then(res => {
        const data = res.data.data || res.data
        setStudents(data.data || data)
        setMeta(data.meta || null)
      })
      .catch(() => setStudents([]))
      .finally(() => setLoading(false))
  }, [search, page])

  useEffect(() => { fetchStudents() }, [fetchStudents])

  const handleSuspend = async (student: AdminStudent) => {
    const action = student.is_suspended ? 'Unsuspend' : 'Suspend'
    const result = await Swal.fire({
      title: `${action} Student?`,
      text: `Are you sure you want to ${action.toLowerCase()} ${student.name}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: student.is_suspended ? '#16a34a' : '#dc2626',
      confirmButtonText: `Yes, ${action}`
    })
    if (result.isConfirmed) {
      try {
        await adminStudentService.suspend(student.id)
        fetchStudents()
        Swal.fire('Done!', `Student has been ${action.toLowerCase()}ed.`, 'success')
      } catch {
        Swal.fire('Error', 'Action failed.', 'error')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Students</h1>
          <p className="text-gray-500 text-sm mt-1">View and manage all registered students.</p>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email, student ID..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-gray-900 focus:ring-4 focus:ring-gray-900/10 transition-all"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <Loader2 size={32} className="animate-spin text-gray-400" />
          </div>
        ) : students.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <User size={36} className="mx-auto mb-3 text-gray-300" />
            <p className="font-semibold">No students found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50/80 border-b border-gray-100">
                <tr>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Student</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">ID</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">University</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Bookings</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Status</th>
                  <th className="text-right py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {students.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                          {s.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{s.name}</p>
                          <p className="text-xs text-gray-400">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-600 font-mono text-xs">{s.student_id}</td>
                    <td className="py-4 px-6 text-gray-600">{s.university || '—'}</td>
                    <td className="py-4 px-6 text-gray-600">{s.bookings_count ?? 0}</td>
                    <td className="py-4 px-6">
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide ${s.is_suspended ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                        {s.is_suspended ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleSuspend(s)}
                        className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${s.is_suspended ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
                      >
                        {s.is_suspended ? <><CheckCircle size={14} /> Unsuspend</> : <><Ban size={14} /> Suspend</>}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
            <span>Page {meta.current_page} of {meta.last_page}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40"><ChevronLeft size={16} /></button>
              <button disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
