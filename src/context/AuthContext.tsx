import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { ownerAuthService, ownerProfileService } from '../../services/api'
import type { OwnerUser } from '../types'

interface AuthContextType {
  user: OwnerUser | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: { name: string; email: string; phone_number: string; location: string; password: string; password_confirmation: string; ghana_card_number?: string }) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<OwnerUser | null>(null)
  const [token, setToken] = useState<string | null>(localStorage.getItem('krib_owner_token'))
  const [loading, setLoading] = useState(true)

  const refreshUser = async () => {
    try {
      const res = await ownerProfileService.get()
      setUser(res.data.data?.hostel_owner || res.data?.hostel_owner || res.data.data || res.data)
    } catch {
      setUser(null)
      setToken(null)
      localStorage.removeItem('krib_owner_token')
    }
  }

  useEffect(() => {
    if (token) {
      refreshUser().finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email: string, password: string) => {
    const res = await ownerAuthService.login({ email, password })
    const data = res.data.data || res.data
    const t = data.token
    localStorage.setItem('krib_owner_token', t)
    localStorage.setItem('krib_owner_role', 'hostel_owner')
    setToken(t)
    setUser(data.hostel_owner)
  }

  const register = async (data: { name: string; email: string; phone_number: string; location: string; password: string; password_confirmation: string; ghana_card_number?: string }) => {
    const res = await ownerAuthService.register(data)
    const d = res.data.data || res.data
    const t = d.token
    localStorage.setItem('krib_owner_token', t)
    localStorage.setItem('krib_owner_role', 'hostel_owner')
    setToken(t)
    setUser(d.hostel_owner)
  }

  const logout = async () => {
    try { await ownerAuthService.logout() } catch { /* ignore */ }
    localStorage.removeItem('krib_owner_token')
    localStorage.removeItem('krib_owner_role')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
