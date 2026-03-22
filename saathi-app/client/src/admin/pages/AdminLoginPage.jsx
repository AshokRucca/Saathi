// src/admin/pages/AdminLoginPage.jsx
import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAdminAuth } from '../context/AdminAuthContext'
import '../admin.css'
import styles from './AdminLoginPage.module.css'

export default function AdminLoginPage() {
  const { login } = useAdminAuth()
  const navigate  = useNavigate()
  const [form,    setForm]    = useState({ email: '', password: '' })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await login(form.email.trim(), form.password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials')
    } finally { setLoading(false) }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* Brand */}
        <div className={styles.brand}>
          <img src="/logo.png" alt="Saathi" style={{height:36,width:'auto',marginBottom:2}} />
          <span className={styles.brandBadge}>Admin Panel</span>
        </div>

        <h1 className={styles.title}>Admin Sign In</h1>
        <p className={styles.sub}>Access the Saathi management panel</p>

        {error && <div className="adm-error">{error}</div>}

        <form onSubmit={submit} className={styles.form}>
          <div className="adm-field">
            <label className="adm-label">Email address</label>
            <input className="adm-input" type="email" name="email"
              placeholder="admin@saathi.com" value={form.email} onChange={handle} required autoFocus />
          </div>
          <div className="adm-field">
            <label className="adm-label">Password</label>
            <input className="adm-input" type="password" name="password"
              placeholder="••••••••" value={form.password} onChange={handle} required />
          </div>
          <button className={`adm-btn adm-btn-primary ${styles.submitBtn}`} type="submit" disabled={loading}>
            {loading ? <><div className="adm-spinner" style={{width:16,height:16,borderWidth:2}} /> Signing in…</> : 'Sign In to Admin Panel'}
          </button>
        </form>

        <div className={styles.footer}>
          <Link to="/" className={styles.backLink}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
            </svg>
            Back to App
          </Link>
          <Link to="/admin/setup" className={styles.setupLink}>First time setup →</Link>
        </div>
      </div>
    </div>
  )
}
