import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { ownerAuthService, ownerProfileService, adminAuthService, adminDashboardService } from '../../services/api'
import type { AdminUser } from '../types'

interface AuthContextType {
  user: any | null
  token: string | null
  role: string | null
  loading: boolean
  setUser: (user: any) => void
  setToken: (token: string | null) => void
  setRole: (role: string | null) => void
  login: (email: string, password: string) => Promise<void>
  register: (data: Record<string, unknown>) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function loadStoredAdminUser(): AdminUser | null {
  try {
    const raw = localStorage.getItem('krib_admin_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const storedRole = localStorage.getItem('krib_owner_role')
  const [user, setUserState] = useState<any | null>(
    storedRole === 'admin' ? loadStoredAdminUser() : null
  )
  const [token, setTokenState] = useState<string | null>(localStorage.getItem('krib_owner_token'))
  const [role, setRoleState] = useState<string | null>(storedRole)
  const [loading, setLoading] = useState(true)

  const setToken = (t: string | null) => {
    if (t) localStorage.setItem('krib_owner_token', t)
    else localStorage.removeItem('krib_owner_token')
    setTokenState(t)
  }

  const setRole = (r: string | null) => {
    if (r) localStorage.setItem('krib_owner_role', r)
    else localStorage.removeItem('krib_owner_role')
    setRoleState(r)
  }

  const setUser = (u: any) => {
    const currentRole = localStorage.getItem('krib_owner_role')
    if (u && currentRole === 'admin') {
      localStorage.setItem('krib_admin_user', JSON.stringify(u))
    } else if (!u) {
      localStorage.removeItem('krib_admin_user')
    }
    setUserState(u)
  }

  const refreshUser = async () => {
    if (role === 'admin') {
      const stored = loadStoredAdminUser()
      if (stored) setUserState(stored)
      return
    }

    try {
      const res = await ownerProfileService.get()
      setUserState(res.data.data?.hostel_owner || res.data?.hostel_owner || res.data.data || res.data)
    } catch {
      setUserState(null)
      setToken(null)
      setRole(null)
    }
  }

  useEffect(() => {
    if (token && role === 'hostel_owner') {
      refreshUser().finally(() => setLoading(false))
    } else if (token && role === 'admin') {
      adminDashboardService.stats()
        .then(() => {
          const stored = loadStoredAdminUser()
          if (stored) {
            setUserState(stored)
          } else {
            setToken(null)
            setRole(null)
          }
        })
        .catch(() => {
          setUserState(null)
          setToken(null)
          setRole(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email: string, password: string) => {
    const res = await ownerAuthService.login({ email, password })
    const data = res.data.data || res.data
    setToken(data.token)
    setRole('hostel_owner')
    localStorage.removeItem('krib_admin_user')
    setUserState(data.hostel_owner)
  }

  const register = async (data: Record<string, unknown>) => {
    const res = await ownerAuthService.register(data as Parameters<typeof ownerAuthService.register>[0])
    const d = res.data.data || res.data
    setToken(d.token)
    setRole('hostel_owner')
    localStorage.removeItem('krib_admin_user')
    setUserState(d.hostel_owner)
  }

  const logout = async () => {
    if (role === 'hostel_owner') {
      try { await ownerAuthService.logout() } catch { /* ignore */ }
    } else if (role === 'admin') {
      try { await adminAuthService.logout() } catch { /* ignore */ }
    }
    setToken(null)
    setRole(null)
    setUserState(null)
    localStorage.removeItem('krib_admin_user')
  }

  return (
    <AuthContext.Provider value={{ user, token, role, loading, setUser, setToken, setRole, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
