// src/admin/AdminApp.jsx
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext'
import AdminLoginPage    from './pages/AdminLoginPage'
import AdminSetupPage    from './pages/AdminSetupPage'
import AdminDashboard    from './pages/AdminDashboard'
import AdminMembers      from './pages/AdminMembers'
import AdminMemberDetail from './pages/AdminMemberDetail'
import AdminActivity     from './pages/AdminActivity'
import AdminTechDocs     from './pages/AdminTechDocs'
import AdminLayout       from './components/AdminLayout'

function AdminPrivateRoute({ children }) {
  const { admin, loading } = useAdminAuth()
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'#0f1117' }}>
      <div style={{ width:32, height:32, border:'2.5px solid rgba(255,255,255,.08)', borderTopColor:'#5b8dee', borderRadius:'50%', animation:'spin .7s linear infinite' }} />
    </div>
  )
  return admin ? children : <Navigate to="/admin/login" replace />
}

function AdminPublicRoute({ children }) {
  const { admin, loading } = useAdminAuth()
  if (loading) return null
  return admin ? <Navigate to="/admin" replace /> : children
}

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminPublicRoute><AdminLoginPage /></AdminPublicRoute>} />
        <Route path="setup" element={<AdminPublicRoute><AdminSetupPage /></AdminPublicRoute>} />
        <Route element={<AdminPrivateRoute><AdminLayout /></AdminPrivateRoute>}>
          <Route index                  element={<AdminDashboard />} />
          <Route path="members"         element={<AdminMembers />} />
          <Route path="members/:id"     element={<AdminMemberDetail />} />
          <Route path="activity"        element={<AdminActivity />} />
          <Route path="docs"            element={<AdminTechDocs />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  )
}
