// src/pages/ForgotUsernamePage.jsx
import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import styles from './Auth.module.css'
import fpStyles from './ForgotPasswordPage.module.css'

export default function ForgotUsernamePage() {
  const [name,    setName]    = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [results, setResults] = useState(null)

  async function submit(e) {
    e.preventDefault()
    setError(''); setResults(null); setLoading(true)
    try {
      const { data } = await api.post('/auth/lookup-username', { name: name.trim() })
      setResults(data)
    } catch (err) {
      setError(err.response?.data?.error || 'Lookup failed. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <div className={styles.page}>
      {/* Left panel */}
      <div className={styles.left}>
        <div className={styles.brand}>
          <div className={styles.brandDots}>
            <span style={{background:'#4285f4'}} /><span style={{background:'#ea4335'}} />
            <span style={{background:'#fbbc04'}} /><span style={{background:'#34a853'}} />
          </div>
          <span className={styles.brandName}>Saathi</span>
        </div>
        <h1 className={styles.headline}>
          Find your<br /><em>account.</em>
        </h1>
        <p className={styles.sub}>
          Enter the name on your account. We'll show a masked hint of the email address so you can identify your account and sign in.
        </p>
        <div className={styles.featureList}>
          {[
            ['🔍', 'Search by your display name'],
            ['🔒', 'Email address is partially hidden for security'],
            ['📧', 'Use the hint to recover via forgot password'],
          ].map(([icon, text]) => (
            <div key={text} className={styles.featureItem}>
              <span className={styles.featureIcon}>{icon}</span>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className={styles.right}>
        <div className={fpStyles.card}>
          <div className={fpStyles.iconWrap} style={{background:'var(--purple)'}}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
          </div>
          <h2 className={fpStyles.title}>Find your account</h2>
          <p className={fpStyles.sub}>
            Enter your display name to look up your account email.
          </p>

          {error && <div className="toast-error">{error}</div>}

          <form onSubmit={submit} className={fpStyles.form}>
            <div className={fpStyles.field}>
              <label className={fpStyles.label}>Your display name</label>
              <input
                className="input-field"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Priya, Rahul, John..."
                minLength={2}
                required
                autoFocus
              />
              <span style={{fontSize:11,color:'var(--on3)',marginTop:3}}>
                Enter at least 2 characters of your name
              </span>
            </div>
            <button className="btn btn-primary" style={{width:'100%',height:48,fontSize:15}}
              type="submit" disabled={loading || name.trim().length < 2}>
              {loading
                ? <><span className="spinner sm"/> Searching…</>
                : 'Find My Account'}
            </button>
          </form>

          {/* Results */}
          {results && (
            <div style={{marginTop:20}}>
              {results.found ? (
                <div>
                  <div style={{
                    background:'var(--green-lt)',border:'1px solid var(--green-bd)',
                    borderRadius:12,padding:'12px 16px',marginBottom:14
                  }}>
                    <p style={{fontSize:13,fontWeight:700,color:'var(--green)',marginBottom:8}}>
                      {results.hints.length} account{results.hints.length > 1 ? 's' : ''} found
                    </p>
                    {results.hints.map((h, i) => (
                      <div key={i} style={{
                        background:'var(--surf)',borderRadius:8,padding:'10px 14px',
                        marginBottom:i < results.hints.length-1 ? 8 : 0,
                        border:'1px solid var(--outline2)'
                      }}>
                        <div style={{fontSize:13,fontWeight:600,color:'var(--on)'}}>{h.name}</div>
                        <div style={{fontSize:12,color:'var(--on2)',marginTop:2}}>
                          Email hint: <code style={{
                            background:'var(--surf3)',padding:'1px 6px',borderRadius:4,
                            fontFamily:'monospace',color:'var(--blue)'
                          }}>{h.emailHint}</code>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p style={{fontSize:12,color:'var(--on3)',lineHeight:1.6,marginBottom:12}}>
                    Recognise your email? Use it to sign in or reset your password.
                  </p>
                  <Link to="/forgot-password" className="btn btn-outline btn-sm"
                    style={{display:'inline-flex',gap:6}}>
                    Reset password with email →
                  </Link>
                </div>
              ) : (
                <div style={{
                  background:'var(--red-lt)',border:'1px solid var(--red-bd)',
                  borderRadius:12,padding:'14px 16px'
                }}>
                  <p style={{fontSize:13,fontWeight:600,color:'var(--red)',marginBottom:4}}>
                    No account found
                  </p>
                  <p style={{fontSize:13,color:'var(--on2)'}}>
                    No active account matched "{name}". Try a different spelling or contact your admin.
                  </p>
                </div>
              )}
            </div>
          )}

          <div className={fpStyles.links}>
            <Link to="/login" className={fpStyles.link}>← Back to sign in</Link>
            <Link to="/forgot-password" className={fpStyles.link}>Reset password</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
