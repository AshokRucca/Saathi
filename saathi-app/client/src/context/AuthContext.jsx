// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../utils/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)

  // Restore session on mount
  useEffect(() => {
    const token = localStorage.getItem('saathi_token')
    const saved = localStorage.getItem('saathi_user')
    if (token && saved) {
      try {
        setUser(JSON.parse(saved))
      } catch { /* ignore */ }
    }
    // Verify token is still valid
    if (token) {
      api.get('/auth/me')
        .then(r => {
          setUser(r.data)
          localStorage.setItem('saathi_user', JSON.stringify(r.data))
        })
        .catch(() => {
          localStorage.removeItem('saathi_token')
          localStorage.removeItem('saathi_user')
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    localStorage.setItem('saathi_token', data.token)
    localStorage.setItem('saathi_user',  JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password })
    localStorage.setItem('saathi_token', data.token)
    localStorage.setItem('saathi_user',  JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('saathi_token')
    localStorage.removeItem('saathi_user')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
