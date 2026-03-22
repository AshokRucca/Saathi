// src/pages/ForgotPasswordPage.jsx
import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import styles from './Auth.module.css'
import fpStyles from './ForgotPasswordPage.module.css'

// ── Step 1: Enter email ──────────────────────────────────────────────────────
function StepEmail({ onNext }) {
  const [email,   setEmail]   = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  async function submit(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email: email.trim() })
      onNext(email.trim())
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <div className={fpStyles.card}>
      <div className={fpStyles.iconWrap}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
          <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
        </svg>
      </div>
      <h2 className={fpStyles.title}>Forgot password?</h2>
      <p className={fpStyles.sub}>
        Enter the email address on your account and we'll send you a 6-digit reset code.
      </p>

      {error && <div className="toast-error">{error}</div>}

      <form onSubmit={submit} className={fpStyles.form}>
        <div className={fpStyles.field}>
          <label className={fpStyles.label}>Email address</label>
          <input
            className="input-field"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            autoFocus
          />
        </div>
        <button className="btn btn-primary" style={{width:'100%',height:48,fontSize:15}}
          type="submit" disabled={loading || !email.trim()}>
          {loading
            ? <><span className="spinner sm"/> Sending code…</>
            : 'Send Reset Code'}
        </button>
      </form>

      <div className={fpStyles.links}>
        <Link to="/login" className={fpStyles.link}>← Back to sign in</Link>
        <Link to="/forgot-username" className={fpStyles.link}>Forgot username?</Link>
      </div>
    </div>
  )
}

// ── Step 2: Enter OTP code ───────────────────────────────────────────────────
function StepCode({ email, onNext, onBack }) {
  const [code,    setCode]    = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [resent,  setResent]  = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await api.post('/auth/verify-reset-code', { email, code: code.trim() })
      onNext(code.trim())
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid code. Please try again.')
    } finally { setLoading(false) }
  }

  async function resend() {
    setError(''); setResent(false)
    try {
      await api.post('/auth/forgot-password', { email })
      setResent(true)
      setTimeout(() => setResent(false), 4000)
    } catch { setError('Could not resend. Try again shortly.') }
  }

  // Auto-format: only digits, max 6
  function handleCode(e) {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6)
    setCode(val)
  }

  return (
    <div className={fpStyles.card}>
      <div className={fpStyles.iconWrap} style={{background:'var(--green)'}}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
          <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
        </svg>
      </div>
      <h2 className={fpStyles.title}>Check your email</h2>
      <p className={fpStyles.sub}>
        We sent a 6-digit code to <strong>{email}</strong>.
        Check your inbox (and spam folder).
      </p>

      {error  && <div className="toast-error">{error}</div>}
      {resent && <div className="toast-success">New code sent! Check your inbox.</div>}

      <form onSubmit={submit} className={fpStyles.form}>
        <div className={fpStyles.field}>
          <label className={fpStyles.label}>6-digit reset code</label>
          <input
            className={`input-field ${fpStyles.codeInput}`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            value={code}
            onChange={handleCode}
            placeholder="000000"
            required
            autoFocus
          />
        </div>
        <button className="btn btn-primary" style={{width:'100%',height:48,fontSize:15}}
          type="submit" disabled={loading || code.length !== 6}>
          {loading
            ? <><span className="spinner sm"/> Verifying…</>
            : 'Verify Code'}
        </button>
      </form>

      <div className={fpStyles.links}>
        <button className={fpStyles.linkBtn} onClick={onBack}>← Use different email</button>
        <button className={fpStyles.linkBtn} onClick={resend}>Resend code</button>
      </div>
    </div>
  )
}

// ── Step 3: Set new password ─────────────────────────────────────────────────
function StepNewPassword({ email, code, onDone }) {
  const [pwd,     setPwd]     = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const strength = pwd.length === 0 ? 0 : pwd.length < 6 ? 1 : pwd.length < 10 ? 2 : 3
  const strColors = ['transparent', 'var(--red)', 'var(--yellow)', 'var(--green)']
  const strLabels = ['', 'Weak', 'Fair', 'Strong']

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (pwd.length < 6) return setError('Password must be at least 6 characters')
    if (pwd !== confirm) return setError('Passwords do not match')
    setLoading(true)
    try {
      await api.post('/auth/reset-password', { email, code, newPassword: pwd })
      onDone()
    } catch (err) {
      setError(err.response?.data?.error || 'Reset failed. Please start over.')
    } finally { setLoading(false) }
  }

  return (
    <div className={fpStyles.card}>
      <div className={fpStyles.iconWrap} style={{background:'var(--yellow)'}}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
          <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 4c1.4 0 2.8 1.22 2.8 2.72v1.28c.73 0 1.4.67 1.4 1.33v4c0 .67-.67 1.33-1.4 1.33H9.2c-.73 0-1.4-.67-1.4-1.33v-4c0-.67.67-1.33 1.4-1.33V7.72C9.2 6.22 10.6 5 12 5z"/>
        </svg>
      </div>
      <h2 className={fpStyles.title}>Set new password</h2>
      <p className={fpStyles.sub}>
        Code verified ✓ — choose a new password for your account.
      </p>

      {error && <div className="toast-error">{error}</div>}

      <form onSubmit={submit} className={fpStyles.form}>
        <div className={fpStyles.field}>
          <label className={fpStyles.label}>New password</label>
          <input
            className="input-field"
            type="password"
            value={pwd}
            onChange={e => setPwd(e.target.value)}
            placeholder="Min. 6 characters"
            required
            autoFocus
          />
          {pwd && (
            <div className={fpStyles.strengthBar}>
              <div className={fpStyles.strengthTrack}>
                <div style={{
                  width: `${(strength/3)*100}%`,
                  background: strColors[strength],
                  height: '100%', borderRadius: 3,
                  transition: 'all .3s'
                }} />
              </div>
              <span style={{color: strColors[strength], fontSize: 11, fontWeight: 500, minWidth: 38}}>
                {strLabels[strength]}
              </span>
            </div>
          )}
        </div>
        <div className={fpStyles.field}>
          <label className={fpStyles.label}>Confirm new password</label>
          <input
            className={`input-field ${confirm && confirm !== pwd ? 'error' : ''}`}
            type="password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            placeholder="Repeat password"
            required
          />
        </div>
        <button className="btn btn-success" style={{width:'100%',height:48,fontSize:15}}
          type="submit" disabled={loading || !pwd || !confirm}>
          {loading
            ? <><span className="spinner sm"/> Updating…</>
            : 'Set New Password'}
        </button>
      </form>
    </div>
  )
}

// ── Step 4: Done ─────────────────────────────────────────────────────────────
function StepDone() {
  return (
    <div className={fpStyles.card} style={{textAlign:'center'}}>
      <div className={fpStyles.successIcon}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="var(--green)">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
      </div>
      <h2 className={fpStyles.title}>Password updated!</h2>
      <p className={fpStyles.sub}>
        Your password has been reset successfully. You can now sign in with your new password.
      </p>
      <Link to="/login" className="btn btn-primary"
        style={{display:'inline-flex',height:48,padding:'0 32px',fontSize:15,marginTop:8}}>
        Sign in now
      </Link>
    </div>
  )
}

// ── Main page — orchestrates all steps ───────────────────────────────────────
export default function ForgotPasswordPage() {
  const [step,  setStep]  = useState(1) // 1=email, 2=code, 3=newpwd, 4=done
  const [email, setEmail] = useState('')
  const [code,  setCode]  = useState('')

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
          {step === 1 && <>Recover your<br /><em>account.</em></>}
          {step === 2 && <>Check your<br /><em>inbox.</em></>}
          {step === 3 && <>Almost<br /><em>there.</em></>}
          {step === 4 && <>You're all<br /><em>set!</em></>}
        </h1>
        <p className={styles.sub}>
          {step === 1 && 'Enter your email and we\'ll send a secure 6-digit code to reset your password.'}
          {step === 2 && 'A 6-digit code was sent to your email. It expires in 15 minutes.'}
          {step === 3 && 'Code verified. Set a strong new password for your account.'}
          {step === 4 && 'Your password has been updated. Sign in to continue.'}
        </p>

        {/* Step indicators */}
        <div className={fpStyles.steps}>
          {['Email', 'Code', 'Password', 'Done'].map((s, i) => (
            <div key={s} className={`${fpStyles.step} ${step > i+1 ? fpStyles.stepDone : ''} ${step === i+1 ? fpStyles.stepActive : ''}`}>
              <div className={fpStyles.stepCircle}>
                {step > i+1
                  ? <svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                  : i+1
                }
              </div>
              <span className={fpStyles.stepLabel}>{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className={styles.right}>
        {step === 1 && (
          <StepEmail onNext={e => { setEmail(e); setStep(2) }} />
        )}
        {step === 2 && (
          <StepCode
            email={email}
            onNext={c => { setCode(c); setStep(3) }}
            onBack={() => setStep(1)}
          />
        )}
        {step === 3 && (
          <StepNewPassword
            email={email}
            code={code}
            onDone={() => setStep(4)}
          />
        )}
        {step === 4 && <StepDone />}
      </div>
    </div>
  )
}
