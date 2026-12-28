import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { apiPost } from './lib/api'
import {
  clearTokens,
  getToken,
  setTokens,
} from './lib/token'

const AuthContext = createContext(null)

function tokenKedaluwarsa(token) {
  if (!token) return true
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return !payload.exp || payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const tersimpan = getToken()
    if (!tersimpan || tokenKedaluwarsa(tersimpan)) {
      clearTokens()
      return null
    }
    return tersimpan
  })

  const login = useCallback(async (username, password) => {
    const data = await apiPost('/api/auth/token/', { username, password })
    setTokens(data.access, data.refresh)
    setToken(data.access)
    return data
  }, [])

  const logout = useCallback(() => {
    clearTokens()
    setToken(null)
  }, [])

  const nilai = useMemo(
    () => ({ token, isLoggedIn: Boolean(token), login, logout }),
    [token, login, logout],
  )

  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}