// src/components/AppBar.jsx
import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './AppBar.module.css'
import ExportButton from './ExportButton'
import ProfilePage from '../pages/ProfilePage'

export default function AppBar({ user, stats, search, onSearch, onImport, onReset, onLogout }) {
  const [menuOpen,    setMenuOpen]    = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handleClick = e => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  return (
    <>
      <header className={styles.bar}>

        {/* Brand */}
        <div className={styles.brand}>
          <img src="/saathi-logo.png" alt="Saathi" className={styles.brandLogo} />
        </div>

        {/* Search */}
        <div className={styles.searchWrap}>
          <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.49 19l-5.73-5.73C15.53 12.2 16 10.91 16 9.5A6.5 6.5 0 1 0 9.5 16c1.41 0 2.7-.47 3.77-1.24L19 20.49 20.49 19zM5 9.5C5 7.01 7.01 5 9.5 5S14 7.01 14 9.5 11.99 14 9.5 14 5 11.99 5 9.5z"/>
          </svg>
          <input
            className={styles.searchInp}
            type="text"
            placeholder="Search posts, hashtags, topics…"
            value={search}
            onChange={e => onSearch(e.target.value)}
            autoComplete="off"
          />
          {search && (
            <button className={`btn-icon sm ${styles.clearBtn}`} onClick={() => onSearch('')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </button>
          )}
        </div>

        {/* Right actions */}
        <div className={styles.actions}>

          {/* Progress pill */}
          {stats && (
            <div className={styles.progPill}>
              <div className={styles.progTrack}>
                <div className={styles.progFill} style={{ width: `${stats.pct}%` }} />
              </div>
              <span className={styles.progLabel}>{stats.pct}%</span>
            </div>
          )}

          <button className={`btn btn-sm btn-outline ${styles.importBtn}`} onClick={onImport}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
            </svg>
            Import
          </button>

          <ExportButton />

          {/* Avatar menu */}
          <div className={styles.avatarWrap} ref={menuRef}>
            <button
              className={styles.avatar}
              onClick={() => setMenuOpen(v => !v)}
              title="Account menu"
            >
              {initials}
            </button>

            <AnimatePresence>
              {menuOpen && (
              <motion.div
                className={styles.menu}
                initial={{ opacity: 0, scale: 0.95, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -8 }}
                transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              >

                {/* Header */}
                <div className={styles.menuHeader}>
                  <div className={styles.menuAvatar}>{initials}</div>
                  <div>
                    <div className={styles.menuName}>{user?.name}</div>
                    <div className={styles.menuEmail}>{user?.email}</div>
                  </div>
                </div>

                <div className={styles.menuDivider} />

                {/* Stats */}
                {stats && (
                  <div className={styles.menuStats}>
                    <div className={styles.menuStat}>
                      <span className={styles.menuStatVal} style={{color:'var(--green)'}}>{stats.completed}</span>
                      <span className={styles.menuStatLbl}>Done</span>
                    </div>
                    <div className={styles.menuStat}>
                      <span className={styles.menuStatVal} style={{color:'var(--red)'}}>{stats.pending}</span>
                      <span className={styles.menuStatLbl}>Pending</span>
                    </div>
                    <div className={styles.menuStat}>
                      <span className={styles.menuStatVal} style={{color:'var(--amber)'}}>{stats.streak}</span>
                      <span className={styles.menuStatLbl}>Streak</span>
                    </div>
                    <div className={styles.menuStat}>
                      <span className={styles.menuStatVal} style={{color:'var(--brand)'}}>{stats.session_count}</span>
                      <span className={styles.menuStatLbl}>Sessions</span>
                    </div>
                  </div>
                )}

                <div className={styles.menuDivider} />

                {/* Account settings */}
                <button
                  className={styles.menuItem}
                  onClick={() => { setProfileOpen(true); setMenuOpen(false) }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                  </svg>
                  Account settings
                </button>

                {/* Reset tasks */}
                <button
                  className={styles.menuItem}
                  onClick={() => { onReset(); setMenuOpen(false) }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
                  </svg>
                  Reset all tasks
                </button>

                <div className={styles.menuDivider} />

                {/* Sign out */}
                <button
                  className={`${styles.menuItem} ${styles.menuItemDanger}`}
                  onClick={onLogout}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
                  </svg>
                  Sign out
                </button>

              </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Profile modal */}
      {profileOpen && <ProfilePage onClose={() => setProfileOpen(false)} />}
    </>
  )
}
