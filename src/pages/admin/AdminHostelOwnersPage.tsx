import React, { useEffect, useState, useCallback } from 'react'
import { Search, Ban, CheckCircle, ChevronLeft, ChevronRight, Loader2, ShieldCheck } from 'lucide-react'
import { adminHostelOwnerService } from '../../../services/api'
import type { AdminHostelOwner } from '../../types'
import Swal from 'sweetalert2'

export default function AdminHostelOwnersPage() {
  const [owners, setOwners] = useState<AdminHostelOwner[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [meta, setMeta] = useState<any>(null)
  const [page, setPage] = useState(1)

  const fetchOwners = useCallback(() => {
    setLoading(true)
    adminHostelOwnerService.getAll({ search, page })
      .then(res => {
        const data = res.data.data || res.data
        setOwners(data.data || data)
        setMeta(data.meta || null)
      })
      .catch(() => setOwners([]))
      .finally(() => setLoading(false))
  }, [search, page])

  useEffect(() => { fetchOwners() }, [fetchOwners])

  const handleVerify = async (owner: AdminHostelOwner) => {
    const result = await Swal.fire({
      title: 'Verify Hostel Owner?',
      text: `Verify ${owner.name} as a trusted hostel owner?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#16a34a',
      confirmButtonText: 'Yes, verify'
    })
    if (result.isConfirmed) {
      try {
        await adminHostelOwnerService.verify(owner.id)
        fetchOwners()
        Swal.fire('Verified!', 'Hostel owner has been verified.', 'success')
      } catch {
        Swal.fire('Error', 'Verification failed.', 'error')
      }
    }
  }

  const handleSuspend = async (owner: AdminHostelOwner) => {
    const action = owner.is_suspended ? 'Unsuspend' : 'Suspend'
    const result = await Swal.fire({
      title: `${action} Hostel Owner?`,
      text: `Are you sure you want to ${action.toLowerCase()} ${owner.name}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: owner.is_suspended ? '#16a34a' : '#dc2626',
      confirmButtonText: `Yes, ${action}`
    })
    if (result.isConfirmed) {
      try {
        await adminHostelOwnerService.suspend(owner.id)
        fetchOwners()
        Swal.fire('Done!', `Hostel owner has been ${action.toLowerCase()}ed.`, 'success')
      } catch {
        Swal.fire('Error', 'Action failed.', 'error')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Hostel Owners</h1>
        <p className="text-gray-500 text-sm mt-1">Verify and manage registered hostel owners.</p>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name, email, owner ID..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1) }}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-gray-900 focus:ring-4 focus:ring-gray-900/10 transition-all"
        />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <Loader2 size={32} className="animate-spin text-gray-400" />
          </div>
        ) : owners.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <ShieldCheck size={36} className="mx-auto mb-3 text-gray-300" />
            <p className="font-semibold">No hostel owners found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50/80 border-b border-gray-100">
                <tr>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Owner</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Phone</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Hostels</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Status</th>
                  <th className="text-right py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {owners.map(o => (
                  <tr key={o.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-sm">
                          {o.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{o.name}</p>
                          <p className="text-xs text-gray-400">{o.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-600">{o.phone_number || '—'}</td>
                    <td className="py-4 px-6 text-gray-600">{o.hostels_count ?? 0}</td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col gap-1">
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide w-fit ${o.is_verified ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                          {o.is_verified ? 'Verified' : 'Unverified'}
                        </span>
                        {o.is_suspended && (
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide w-fit bg-red-100 text-red-600">
                            Suspended
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {!o.is_verified && (
                          <button
                            onClick={() => handleVerify(o)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                          >
                            <CheckCircle size={14} /> Verify
                          </button>
                        )}
                        <button
                          onClick={() => handleSuspend(o)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${o.is_suspended ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
                        >
                          {o.is_suspended ? <><CheckCircle size={14} /> Unsuspend</> : <><Ban size={14} /> Suspend</>}
                        </button>
                      </div>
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
