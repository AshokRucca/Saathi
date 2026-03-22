// src/pages/LoginPage.jsx
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSnack } from '../context/SnackContext'
import { motion } from 'framer-motion'
import styles from './Auth.module.css'

const containerAnim = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 }
  },
  exit: { opacity: 0, scale: 0.98, filter: 'blur(8px)', transition: { duration: 0.3 } }
}

const itemUp = {
  hidden: { opacity: 0, y: 40, filter: 'blur(10px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 300, damping: 24 } }
}

const itemRight = {
  hidden: { opacity: 0, x: -30, filter: 'blur(10px)' },
  show: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 300, damping: 24 } }
}

const cardEnter = {
  hidden: { opacity: 0, scale: 0.9, y: 20, filter: 'blur(15px)' },
  show: { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 260, damping: 20, delay: 0.2 } }
}

export default function LoginPage() {
  const { login }    = useAuth()
  const { showSnack } = useSnack()
  const navigate     = useNavigate()

  const [form,    setForm]    = useState({ email: '', password: '' })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  async function submit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      await login(form.email.trim(), form.password)
      showSnack('Welcome back! 🕯️')
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <motion.div 
      className={styles.page}
      variants={containerAnim}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      {/* ── Left panel ── */}
      <div className={styles.left}>
        <div className={styles.leftGrid} />
        
        <motion.div variants={itemRight} className={styles.logo}>
          <img src="/saathi-logo.png" alt="Saathi by Cosmic Soul" className={styles.logoImg} />
        </motion.div>

        <motion.h1 variants={itemUp} className={styles.headline}>
          Your content calendar,<br />
          <em>always on track.</em>
        </motion.h1>
        
        <motion.p variants={itemUp} className={styles.sub}>
          Track every post, measure impact, and never miss a publish date —
          all in one beautifully organised place.
        </motion.p>

        <motion.div variants={itemUp} className={styles.featureList}>
          {[
            ['📅', 'Week-wise task management'],
            ['📊', 'Live completion analytics'],
            ['📥', 'Smart content plan import'],
            ['📄', 'Export to Excel & PDF'],
            ['👥', 'Team roles & admin panel'],
          ].map(([icon, text], i) => (
            <motion.div 
              key={text} 
              className={styles.featureItem}
              variants={itemUp}
              whileHover={{ scale: 1.03, x: 10, background: 'rgba(255,255,255,0.2)' }}
              whileTap={{ scale: 0.98 }}
            >
              <span className={styles.featureIcon}>{icon}</span>
              <span>{text}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Decorative candle */}
        <motion.div variants={itemUp} className={styles.candleWrap} style={{ animation: 'float 5s ease-in-out infinite' }}>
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
        </motion.div>
      </div>

      {/* ── Right panel ── */}
      <div className={styles.right}>
        <motion.div variants={cardEnter} className={styles.card}>
          <div className={styles.cardLogo}>
            <img src="/saathi-logo.png" alt="Saathi" className={styles.cardLogoImg} />
          </div>

          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Welcome back</h2>
            <p className={styles.cardSub}>Sign in to your workspace</p>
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
              <label className={styles.label}>Email address</label>
              <div className={styles.inputWrap}>
                <span className={styles.inputIcon}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                  </svg>
                </span>
                <input
                  className="input-field"
                  style={{paddingLeft: 44}}
                  type="email" name="email"
                  placeholder="you@example.com"
                  value={form.email} onChange={handle}
                  required autoFocus autoComplete="email"
                />
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Password</label>
              <div className={styles.inputWrap}>
                <span className={styles.inputIcon}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                  </svg>
                </span>
                <input
                  className="input-field"
                  style={{paddingLeft: 44, paddingRight: 44}}
                  type={showPwd ? 'text' : 'password'}
                  name="password"
                  placeholder="Your password"
                  value={form.password} onChange={handle}
                  required autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPwd(v => !v)}
                  style={{
                    position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
                    background:'none', border:'none', cursor:'pointer', color:'var(--on3)',
                    padding:4, borderRadius:4, display:'flex', alignItems:'center'
                  }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    {showPwd
                      ? <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                      : <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>}
                  </svg>
                </button>
              </div>
              <div style={{textAlign:'right', marginTop:4}}>
                <Link to="/forgot-password" className={styles.link} style={{fontSize:12}}>
                  Forgot password?
                </Link>
              </div>
            </div>

            <motion.button 
              className={styles.submitBtn} 
              type="submit" disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
            >
              {loading ? <><span className="spinner sm" style={{borderTopColor:'#fff',borderColor:'rgba(255,255,255,.3)'}} /> Signing in…</> : 'Sign in'}
            </motion.button>
          </form>

          <p className={styles.switchLink}>
            Don't have an account?{' '}
            <Link to="/register" className={styles.link}>Create one free</Link>
          </p>
          <p style={{textAlign:'center', fontSize:12, color:'var(--on3)', marginTop:8}}>
            <Link to="/forgot-username" className={styles.link} style={{fontSize:12, fontWeight:500}}>
              Forgot username?
            </Link>
          </p>
        </motion.div>
      </div>
    </motion.div>
  )
}
