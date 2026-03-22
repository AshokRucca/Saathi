// src/admin/context/AdminAuthContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import adminApi from '../adminApi'

const AdminAuthContext = createContext(null)

export function AdminAuthProvider({ children }) {
  const [admin,   setAdmin]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('saathi_admin_token')
    const saved = localStorage.getItem('saathi_admin')
    if (token && saved) {
      try { setAdmin(JSON.parse(saved)) } catch {}
    }
    if (token) {
      adminApi.get('/auth/me')
        .then(r => { setAdmin(r.data); localStorage.setItem('saathi_admin', JSON.stringify(r.data)) })
        .catch(() => {
          localStorage.removeItem('saathi_admin_token')
          localStorage.removeItem('saathi_admin')
          setAdmin(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const { data } = await adminApi.post('/auth/login', { email, password })
    localStorage.setItem('saathi_admin_token', data.token)
    localStorage.setItem('saathi_admin', JSON.stringify(data.admin))
    setAdmin(data.admin)
    return data.admin
  }, [])

  const setup = useCallback(async (name, email, password, setupKey) => {
    const { data } = await adminApi.post('/auth/setup', { name, email, password, setupKey })
    localStorage.setItem('saathi_admin_token', data.token)
    localStorage.setItem('saathi_admin', JSON.stringify(data.admin))
    setAdmin(data.admin)
    return data.admin
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('saathi_admin_token')
    localStorage.removeItem('saathi_admin')
    setAdmin(null)
  }, [])

  return (
    <AdminAuthContext.Provider value={{ admin, loading, login, setup, logout }}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export const useAdminAuth = () => useContext(AdminAuthContext)
