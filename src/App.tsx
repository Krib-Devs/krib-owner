import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import DashboardLayout from './components/DashboardLayout'
import DashboardPage from './pages/DashboardPage'
import HostelsPage from './pages/HostelsPage'
import AddHostelPage from './pages/AddHostelPage'
import EditHostelPage from './pages/EditHostelPage'
import HostelDetailsPage from './pages/HostelDetailsPage'
import BookingsPage from './pages/BookingsPage'
import ProfilePage from './pages/ProfilePage'
import AdminLayout from './components/AdminLayout'
import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminStudentsPage from './pages/admin/AdminStudentsPage'
import AdminHostelOwnersPage from './pages/admin/AdminHostelOwnersPage'
import AdminHostelsPage from './pages/admin/AdminHostelsPage'
import AdminBookingsPage from './pages/admin/AdminBookingsPage'
import AdminReviewsPage from './pages/admin/AdminReviewsPage'

function App() {
  return (
    <Routes>
      {/* Hostel Owner Auth */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Hostel Owner Dashboard */}
      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="hostels" element={<HostelsPage />} />
        <Route path="hostels/add" element={<AddHostelPage />} />
        <Route path="hostels/:id" element={<HostelDetailsPage />} />
        <Route path="hostels/:id/edit" element={<EditHostelPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* Admin Portal (separate at /krib-admin) */}
      <Route path="/krib-admin/login" element={<AdminLoginPage />} />
      <Route path="/krib-admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="students" element={<AdminStudentsPage />} />
        <Route path="owners" element={<AdminHostelOwnersPage />} />
        <Route path="hostels" element={<AdminHostelsPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="reviews" element={<AdminReviewsPage />} />
      </Route>
      
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App