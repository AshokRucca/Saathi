// src/pages/ProfilePage.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSnack } from '../context/SnackContext'
import { fmtDateTime, fmtDate } from '../utils/date'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../utils/api'
import styles from './ProfilePage.module.css'

const sheetVariants = {
  hidden: { opacity: 0, scale: 0.92, y: 20, filter: 'blur(12px)' },
  visible: { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 300, damping: 24 } },
  exit: { opacity: 0, scale: 0.92, y: 10, filter: 'blur(8px)', transition: { duration: 0.2 } }
}

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2 } }
}

export default function ProfilePage({ onClose }) {
  const { user, logout } = useAuth()
  const { showSnack }    = useSnack()
  const navigate         = useNavigate()

  const [profile,    setProfile]    = useState(null)
  const [loading,    setLoading]    = useState(true)
  const [section,    setSection]    = useState('profile')
  const [name,       setName]       = useState('')
  const [saving,     setSaving]     = useState(false)
  const [curPwd,     setCurPwd]     = useState('')
  const [newPwd,     setNewPwd]     = useState('')
  const [cfmPwd,     setCfmPwd]     = useState('')
  const [pwdLoading, setPwdLoading] = useState(false)
  const [delPwd,     setDelPwd]     = useState('')
  const [delLoading, setDelLoading] = useState(false)
  const [delConfirm, setDelConfirm] = useState(false)
  const [error,      setError]      = useState('')

  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  useEffect(() => {
    api.get('/profile')
      .then(r => { setProfile(r.data); setName(r.data.name) })
      .catch(() => setError('Failed to load profile'))
      .finally(() => setLoading(false))
  }, [])

  async function saveName(e) {
    e.preventDefault()
    if (!name.trim()) return
    setError(''); setSaving(true)
    try {
      await api.patch('/profile', { name: name.trim() })
      showSnack('Name updated ✓')
    } catch (err) {
      setError(err.response?.data?.error || 'Update failed')
    } finally { setSaving(false) }
  }

  async function changePassword(e) {
    e.preventDefault()
    setError('')
    if (newPwd.length < 6) return setError('New password must be at least 6 characters')
    if (newPwd !== cfmPwd)  return setError('Passwords do not match')
    setPwdLoading(true)
    try {
      await api.post('/profile/change-password', { currentPassword: curPwd, newPassword: newPwd })
      showSnack('Password changed ✓')
      setCurPwd(''); setNewPwd(''); setCfmPwd('')
    } catch (err) {
      setError(err.response?.data?.error || 'Password change failed')
    } finally { setPwdLoading(false) }
  }

  async function deleteAccount(e) {
    e.preventDefault()
    setError('')
    if (!delPwd) return setError('Enter your password to confirm')
    setDelLoading(true)
    try {
      await api.delete('/profile', { data: { password: delPwd } })
      showSnack('Account deleted')
      logout()
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || 'Deletion failed')
    } finally { setDelLoading(false) }
  }

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2)
    : '?'

  const pwdStrength = newPwd.length === 0 ? 0 : newPwd.length < 6 ? 1 : newPwd.length < 10 ? 2 : 3
  const pwdColors   = ['transparent','var(--red)','var(--yellow)','var(--green)']
  const pwdLabels   = ['','Weak','Fair','Strong']

  return (
    <AnimatePresence>
      <motion.div
        className={styles.backdrop}
        variants={backdropVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className={styles.sheet}
          variants={sheetVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
        <div className={styles.header}>
          <button className="btn-icon" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
          <h2 className={styles.title}>Account Settings</h2>
        </div>

        <div className={styles.body}>
          {loading ? (
            <div style={{ display:'flex', justifyContent:'center', padding:40 }}>
              <div className="spinner" />
            </div>
          ) : (
            <>
              {/* Avatar */}
              <div className={styles.avatarSection}>
                <div className={styles.avatar}>{initials}</div>
                <div>
                  <div className={styles.avatarName}>{user?.name}</div>
                  <div className={styles.avatarEmail}>{user?.email}</div>
                  {profile?.created_at && (
                    <div className={styles.avatarSince}>
                      Member since {fmtDate(profile.created_at, { day:'numeric', month:'long', year:'numeric' })}
                    </div>
                  )}
                </div>
              </div>

              {/* Stats */}
              {profile?.stats && (
                <div className={styles.statsRow}>
                  {[
                    { label: 'Posts',    value: profile.stats.total_posts, color: 'var(--blue)'   },
                    { label: 'Done',     value: profile.stats.completed,   color: 'var(--green)'  },
                    { label: 'Weeks',    value: profile.stats.weeks,       color: 'var(--yellow)' },
                    { label: 'Sessions', value: profile.session_count||1,  color: 'var(--purple)' },
                  ].map(s => (
                    <div key={s.label} className={styles.statBox}>
                      <div className={styles.statVal} style={{ color: s.color }}>{s.value}</div>
                      <div className={styles.statLbl}>{s.label}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Tabs */}
              <div className={styles.tabs}>
                {[
                  { key: 'profile',  label: 'Profile'    },
                  { key: 'security', label: 'Security'   },
                  { key: 'danger',   label: 'Danger Zone'},
                ].map(t => (
                  <button
                    key={t.key}
                    className={`${styles.tab} ${section === t.key ? styles.tabOn : ''} ${t.key==='danger' ? styles.tabDanger : ''}`}
                    onClick={() => { setSection(t.key); setError('') }}
                  >{t.label}</button>
                ))}
              </div>

              {error && <div className="toast-error">{error}</div>}

              {/* Profile */}
              {section === 'profile' && (
                <form onSubmit={saveName} className={styles.form}>
                  <div className={styles.fieldGroup}>
                    <label className={styles.label}>Display name</label>
                    <input className="input-field" type="text" value={name}
                      onChange={e => setName(e.target.value)} placeholder="Your name" required />
                  </div>
                  <div className={styles.fieldGroup}>
                    <label className={styles.label}>Email address</label>
                    <input className="input-field" type="email" value={user?.email||''} disabled
                      style={{ opacity:.6, cursor:'not-allowed' }} />
                    <p className={styles.hint}>Email cannot be changed.</p>
                  </div>
                  {profile?.last_login && (
                    <div className={styles.infoRow}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--on3)">
                        <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/>
                      </svg>
                      Last login: {fmtDateTime(profile.last_login)}
                    </div>
                  )}
                  <button type="submit" className="btn btn-primary" disabled={saving||!name.trim()}>
                    {saving ? <><span className="spinner sm"/>Saving…</> : 'Save changes'}
                  </button>
                </form>
              )}

              {/* Security */}
              {section === 'security' && (
                <form onSubmit={changePassword} className={styles.form}>
                  <div className={styles.sectionHead}>Change password</div>
                  <div className={styles.fieldGroup}>
                    <label className={styles.label}>Current password</label>
                    <input className="input-field" type="password" value={curPwd}
                      onChange={e => setCurPwd(e.target.value)} placeholder="••••••••" required />
                  </div>
                  <div className={styles.fieldGroup}>
                    <label className={styles.label}>New password</label>
                    <input className="input-field" type="password" value={newPwd}
                      onChange={e => setNewPwd(e.target.value)} placeholder="Min. 6 characters" required />
                    {newPwd && (
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:4 }}>
                        <div style={{ flex:1, height:4, background:'var(--outline)', borderRadius:2, overflow:'hidden' }}>
                          <div style={{ width:`${(pwdStrength/3)*100}%`, height:'100%', background:pwdColors[pwdStrength], borderRadius:2, transition:'all .3s' }} />
                        </div>
                        <span style={{ fontSize:11, fontWeight:500, color:pwdColors[pwdStrength], minWidth:36 }}>
                          {pwdLabels[pwdStrength]}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className={styles.fieldGroup}>
                    <label className={styles.label}>Confirm new password</label>
                    <input
                      className={`input-field ${cfmPwd && cfmPwd!==newPwd ? 'error' : ''}`}
                      type="password" value={cfmPwd}
                      onChange={e => setCfmPwd(e.target.value)} placeholder="Repeat password" required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={pwdLoading}>
                    {pwdLoading ? <><span className="spinner sm"/>Updating…</> : 'Update password'}
                  </button>
                </form>
              )}

              {/* Danger zone */}
              {section === 'danger' && (
                <div className={styles.dangerZone}>
                  <div className={styles.dangerBanner}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--red)" style={{flexShrink:0}}>
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                    </svg>
                    <div>
                      <div className={styles.dangerTitle}>Danger Zone</div>
                      <div className={styles.dangerSub}>
                        Deleting your account is <strong>permanent and irreversible</strong>. All data — weeks, posts, completions, and activity history — will be deleted immediately.
                      </div>
                    </div>
                  </div>
                  {!delConfirm ? (
                    <button className="btn btn-danger" onClick={() => setDelConfirm(true)}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                      </svg>
                      Delete my account
                    </button>
                  ) : (
                    <form onSubmit={deleteAccount} className={styles.form}>
                      <div className={styles.delConfirmBox}>
                        <p className={styles.delConfirmText}>
                          Type your password to confirm permanent deletion:
                        </p>
                        <input className="input-field error" type="password" value={delPwd}
                          onChange={e => setDelPwd(e.target.value)} placeholder="Your password" required autoFocus />
                        <div style={{ display:'flex', gap:10 }}>
                          <button type="submit" className="btn btn-danger" disabled={delLoading||!delPwd}>
                            {delLoading ? <><span className="spinner sm"/>Deleting…</> : 'Yes, delete permanently'}
                          </button>
                          <button type="button" className="btn btn-outline"
                            onClick={() => { setDelConfirm(false); setDelPwd('') }}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </>
          )}
        </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
