// src/admin/pages/AdminSetupPage.jsx
import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAdminAuth } from '../context/AdminAuthContext'
import '../admin.css'
import styles from './AdminLoginPage.module.css'

export default function AdminSetupPage() {
  const { setup }  = useAdminAuth()
  const navigate   = useNavigate()
  const [form,    setForm]    = useState({ name:'', email:'', password:'', setupKey:'' })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await setup(form.name, form.email, form.password, form.setupKey)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || 'Setup failed')
    } finally { setLoading(false) }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <div className={styles.brandDots}>
            <span style={{background:'#4285f4'}} /><span style={{background:'#ea4335'}} />
            <span style={{background:'#fbbc04'}} /><span style={{background:'#34a853'}} />
          </div>
          <span className={styles.brandName}>Saathi <b>Admin</b></span>
          <span className={styles.brandBadge}>Setup</span>
        </div>

        <h1 className={styles.title}>First-Time Setup</h1>
        <p className={styles.sub}>Create the super admin account. This can only be done once.</p>

        {error && <div className="adm-error">{error}</div>}

        <form onSubmit={submit} className={styles.form}>
          <div className="adm-field">
            <label className="adm-label">Setup Key</label>
            <input className="adm-input" type="password" name="setupKey"
              placeholder="From your .env: ADMIN_SETUP_KEY"
              value={form.setupKey} onChange={handle} required autoFocus />
          </div>
          <div className="adm-field">
            <label className="adm-label">Your Name</label>
            <input className="adm-input" type="text" name="name"
              placeholder="Admin name" value={form.name} onChange={handle} required />
          </div>
          <div className="adm-field">
            <label className="adm-label">Email</label>
            <input className="adm-input" type="email" name="email"
              placeholder="admin@saathi.com" value={form.email} onChange={handle} required />
          </div>
          <div className="adm-field">
            <label className="adm-label">Password (min 8 chars)</label>
            <input className="adm-input" type="password" name="password"
              placeholder="Strong password" value={form.password} onChange={handle} required minLength={8} />
          </div>
          <button className={`adm-btn adm-btn-primary ${styles.submitBtn}`} type="submit" disabled={loading}>
            {loading ? 'Creating…' : 'Create Admin Account'}
          </button>
        </form>

        <div className={styles.footer}>
          <Link to="/admin/login" className={styles.backLink}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
            </svg>
            Back to Login
          </Link>
          <span style={{fontSize:11,color:'#5a6180'}}>ADMIN_SETUP_KEY in .env</span>
        </div>
      </div>
    </div>
  )
}
