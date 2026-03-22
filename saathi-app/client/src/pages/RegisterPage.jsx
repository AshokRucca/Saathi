// src/pages/RegisterPage.jsx
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSnack } from '../context/SnackContext'
import { motion } from 'framer-motion'
import styles from './Auth.module.css'

export default function RegisterPage() {
  const { register } = useAuth()
  const { showSnack } = useSnack()
  const navigate = useNavigate()

  const [form,    setForm]    = useState({ name:'', email:'', password:'', confirm:'' })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) return setError('Password must be at least 6 characters')
    if (form.password !== form.confirm) return setError('Passwords do not match')
    setLoading(true)
    try {
      await register(form.name.trim(), form.email.trim(), form.password)
      showSnack('Account created! Welcome to Saathi 🎉')
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const strength = form.password.length === 0 ? 0
    : form.password.length < 6 ? 1
    : form.password.length < 10 ? 2 : 3
  const strengthColors = ['transparent','#B3261E','#F59E0B','#1E8A4C']
  const strengthLabels = ['','Weak','Fair','Strong']

  return (
    <motion.div 
      className={styles.page}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, filter: 'blur(8px)' }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className={styles.left}>
        <div className={styles.leftGrid} />
        <div className={styles.logo}>
          <img src="/saathi-logo.png" alt="Saathi by Cosmic Soul" className={styles.logoImg} />
        </div>
        <h1 className={styles.headline}>
          Start managing your<br /><em>content calendar.</em>
        </h1>
        <p className={styles.sub}>
          Create your free account and get Saathi's content plan loaded instantly.
        </p>
        <div className={`${styles.onboardingSteps} stagger`}>
          {[
            ['1', 'Create your account'],
            ['2', 'Your content plan loads automatically'],
            ['3', 'Start completing tasks & tracking progress'],
          ].map(([num, text]) => (
            <div key={num} className={styles.step}>
              <div className={styles.stepNum}>{num}</div>
              <span>{text}</span>
            </div>
          ))}
        </div>

        {/* Decorative candle */}
        <div className={styles.candleWrap} style={{ animation: 'float 5s ease-in-out infinite' }}>
          <svg width="80" height="100" viewBox="0 0 80 100" fill="none">
            <ellipse cx="40" cy="88" rx="28" ry="8" fill="rgba(208,188,255,.5)"/>
            <rect x="26" y="40" width="28" height="48" rx="6" fill="rgba(208,188,255,.65)"/>
            <line x1="40" y1="40" x2="40" y2="24" stroke="rgba(255,255,255,.5)" strokeWidth="2"/>
            <g className={styles.candleFlame}>
              <ellipse cx="40" cy="18" rx="8" ry="12" fill="#F5A623"/>
              <ellipse cx="40" cy="20" rx="5" ry="8" fill="#FFC857"/>
              <ellipse cx="40" cy="22" rx="2.5" ry="4" fill="#FFF4C2"/>
            </g>
          </svg>
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.card}>
          <div className={styles.cardLogo}>
            <img src="/saathi-logo.png" alt="Saathi" className={styles.cardLogoImg} />
          </div>

          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Create account</h2>
            <p className={styles.cardSub}>Free forever. No credit card needed.</p>
          </div>

          <form onSubmit={submit} className={styles.form}>
            {error && (
              <div className="toast-error fade-fast">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                {error}
              </div>
            )}

            <div className={styles.field}>
              <label className={styles.label}>Full name</label>
              <input className="input-field" type="text" name="name"
                placeholder="Your name" value={form.name} onChange={handle} required autoFocus />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Email address</label>
              <input className="input-field" type="email" name="email"
                placeholder="you@example.com" value={form.email} onChange={handle} required />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Password</label>
              <input className="input-field" type="password" name="password"
                placeholder="Min. 6 characters" value={form.password} onChange={handle} required />
              {form.password.length > 0 && (
                <div className={styles.strengthBar}>
                  <div className={styles.strengthTrack}>
                    <div style={{
                      width: `${(strength/3)*100}%`,
                      background: strengthColors[strength],
                      height:'100%', borderRadius:2,
                      transition:'all .3s'
                    }} />
                  </div>
                  <span style={{color: strengthColors[strength], fontSize:11, fontWeight:500, letterSpacing:'.25px'}}>
                    {strengthLabels[strength]}
                  </span>
                </div>
              )}
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Confirm password</label>
              <input className={`input-field${form.confirm && form.confirm !== form.password ? ' error' : ''}`}
                type="password" name="confirm"
                placeholder="Repeat password" value={form.confirm} onChange={handle} required />
            </div>

            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? <><span className="spinner sm" style={{borderTopColor:'#fff',borderColor:'rgba(255,255,255,.3)'}} /> Creating account…</> : 'Create account'}
            </button>
          </form>

          <p className={styles.switchLink}>
            Already have an account?{' '}
            <Link to="/login" className={styles.link}>Sign in</Link>
          </p>
        </div>
      </div>
    </motion.div>
  )
}
