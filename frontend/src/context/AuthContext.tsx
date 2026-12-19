import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import axios from 'axios'
import { api } from '../services/api'
import type { ApiErrorResponse, AuthResponse, User } from '../types/auth'

interface AuthContextValue {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (name: string, email: string, password: string) => Promise<void>
  updateProfile: (name: string, email: string) => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)
const authPath = '/v1/auth'

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<ApiErrorResponse>(error)) return error.response?.data?.error || error.response?.data?.message || 'Unable to connect. Please try again.'
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

export { getErrorMessage }

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('cloudops_token')
    if (!token) {
      setLoading(false)
      return
    }
    api.get<{ data: { user: User } }>(`${authPath}/me`)
      .then(({ data }) => setUser(data.data.user))
      .catch(() => {
        localStorage.removeItem('cloudops_token')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const storeAuth = useCallback((result: AuthResponse) => {
    localStorage.setItem('cloudops_token', result.data.token)
    setUser(result.data.user)
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const { data } = await api.post<AuthResponse>(`${authPath}/login`, { email, password })
    storeAuth(data)
  }, [storeAuth])

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const { data } = await api.post<AuthResponse>(`${authPath}/register`, { name, email, password })
    storeAuth(data)
  }, [storeAuth])

  const updateProfile = useCallback(async (name: string, email: string) => {
    const { data } = await api.patch<{ data: { user: User } }>(`${authPath}/me`, { name, email })
    setUser(data.data.user)
  }, [])

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const { data } = await api.post<AuthResponse>(`${authPath}/change-password`, { currentPassword, newPassword })
    storeAuth(data)
  }, [storeAuth])

  const signOut = useCallback(async () => {
    try {
      await api.post(`${authPath}/logout`)
    } finally {
      localStorage.removeItem('cloudops_token')
      setUser(null)
    }
  }, [])

  const value = useMemo(() => ({ user, loading, signIn, signUp, updateProfile, changePassword, signOut }), [user, loading, signIn, signUp, updateProfile, changePassword, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

export { getErrorMessage as authErrorMessage }
