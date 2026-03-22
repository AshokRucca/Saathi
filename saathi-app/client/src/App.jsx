// src/App.jsx
import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { SnackProvider } from './context/SnackContext'
import LoginPage            from './pages/LoginPage'
import RegisterPage         from './pages/RegisterPage'
import DashboardPage        from './pages/DashboardPage'
import NotFoundPage         from './pages/NotFoundPage'
import ForgotPasswordPage   from './pages/ForgotPasswordPage'
import ForgotUsernamePage   from './pages/ForgotUsernamePage'
import AdminApp             from './admin/AdminApp'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh' }}>
      <div className="spinner" />
    </div>
  )
  return user ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <Navigate to="/" replace /> : children
}

import { AnimatePresence } from 'framer-motion'

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* ── Public user routes ── */}
        <Route path="/login"            element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register"         element={<PublicRoute><RegisterPage /></PublicRoute>} />
        <Route path="/forgot-password"  element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
        <Route path="/forgot-username"  element={<PublicRoute><ForgotUsernamePage /></PublicRoute>} />

        {/* ── Protected user routes ── */}
        <Route path="/" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />

        {/* ── Admin panel (own auth system) ── */}
        <Route path="/admin/*" element={<AdminApp />} />

        {/* ── 404 ── */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SnackProvider>
          <AnimatedRoutes />
        </SnackProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
