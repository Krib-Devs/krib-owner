import React, { useEffect, useState, useCallback } from 'react'
import { ChevronLeft, ChevronRight, Loader2, MessageSquare, Star, Trash2 } from 'lucide-react'
import { adminReviewService } from '../../../services/api'
import type { AdminReview } from '../../types'
import Swal from 'sweetalert2'

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([])
  const [loading, setLoading] = useState(true)
  const [meta, setMeta] = useState<any>(null)
  const [page, setPage] = useState(1)

  const fetchReviews = useCallback(() => {
    setLoading(true)
    adminReviewService.getAll({ page })
      .then(res => {
        const data = res.data.data || res.data
        setReviews(data.data || data)
        setMeta(data.meta || null)
      })
      .catch(() => setReviews([]))
      .finally(() => setLoading(false))
  }, [page])

  useEffect(() => { fetchReviews() }, [fetchReviews])

  const handleDelete = async (review: AdminReview) => {
    const result = await Swal.fire({
      title: 'Delete Review?',
      text: 'This will permanently remove the review. This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Yes, delete'
    })
    if (result.isConfirmed) {
      try {
        await adminReviewService.delete(review.id)
        fetchReviews()
        Swal.fire('Deleted!', 'Review has been removed.', 'success')
      } catch {
        Swal.fire('Error', 'Failed to delete review.', 'error')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Reviews</h1>
        <p className="text-gray-500 text-sm mt-1">Moderate student reviews across all hostels.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <Loader2 size={32} className="animate-spin text-gray-400" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <MessageSquare size={36} className="mx-auto mb-3 text-gray-300" />
            <p className="font-semibold">No reviews found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50/80 border-b border-gray-100">
                <tr>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Student</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Hostel</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Rating</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Comment</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Date</th>
                  <th className="text-right py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {reviews.map(r => (
                  <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <p className="font-semibold text-gray-900">{r.student?.name || '—'}</p>
                      <p className="text-xs text-gray-400">{r.student?.email}</p>
                    </td>
                    <td className="py-4 px-6 text-gray-600">
                      <p>{r.hostel?.hostel_name || '—'}</p>
                      <p className="text-xs text-gray-400">{r.hostel?.city}</p>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1">
                        <Star size={14} className="text-yellow-500 fill-yellow-500" />
                        <span className="font-bold text-gray-900">{r.rating}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-600 max-w-xs truncate">
                      {r.comment || '—'}
                    </td>
                    <td className="py-4 px-6 text-gray-500 text-xs">
                      {r.created_at ? new Date(r.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleDelete(r)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                      >
                        <Trash2 size={14} /> Delete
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
