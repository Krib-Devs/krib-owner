import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import DashboardLayout from './components/DashboardLayout'
import DashboardPage from './pages/DashboardPage'
import HostelsPage from './pages/HostelsPage'
import AddHostelPage from './pages/AddHostelPage'
import EditHostelPage from './pages/EditHostelPage'
import HostelDetailsPage from './pages/HostelDetailsPage'
import ProfilePage from './pages/ProfilePage'

function App() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Dashboard Routes (Protected layout) */}
      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="hostels" element={<HostelsPage />} />
        <Route path="hostels/add" element={<AddHostelPage />} />
        <Route path="hostels/:id" element={<HostelDetailsPage />} />
        <Route path="hostels/:id/edit" element={<EditHostelPage />} />
        <Route path="bookings" element={<div>Bookings (WIP)</div>} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App