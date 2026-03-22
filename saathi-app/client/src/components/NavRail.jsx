// src/components/NavRail.jsx
import React from 'react'
import styles from './NavRail.module.css'
import { motion } from 'framer-motion'

const NAV_ICONS = {
  tasks: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"/></svg>,
  analytics: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg>,
  history: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M13 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 16c-3.87 0-7-3.13-7-7h2c0 2.76 2.24 5 5 5s5-2.24 5-5-2.24-5-5-5c-1.38 0-2.63.56-3.54 1.46L11 11H4V4l2.51 2.51C7.79 5.28 9.3 4.5 11 4.21V3A9 9 0 0 0 4 12c0 4.97 4.03 9 9 9s9-4.03 9-9h-2c0 3.87-3.13 7-7 7z"/></svg>,
  done: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>,
  pending: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/></svg>,
  import: <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>,
}

export default function NavRail({ activeFilter, activeTab, onFilter, onTab, onImport, stats, weeks }) {
  const doneCount    = stats?.completed || 0
  const pendingCount = stats?.pending   || 0

  function handleTabClick(tab) {
    onTab(tab)
    if (tab === 'tasks') onFilter('all')
  }

  function NavItem({ isActive, onClick, icon, label, badge, badgeBg }) {
    return (
      <motion.button
        className={`${styles.item} ${isActive ? styles.on : ''}`}
        onClick={onClick}
        title={label}
        style={{ position: 'relative' }}
        whileHover={{ scale: 1.05, background: 'rgba(0,0,0,0.04)' }}
        whileTap={{ scale: 0.95 }}
      >
        <div className={styles.indicator} style={{ position: 'relative', zIndex: 1 }}>
          {isActive && (
            <motion.div
              layoutId="navRailActivePill"
              className={styles.indicatorBg}
              transition={{ type: 'spring', stiffness: 350, damping: 30 }}
              style={{
                position: 'absolute', inset: 0,
                background: 'var(--md-secondary-container)',
                borderRadius: '999px', zIndex: -1
              }}
            />
          )}
          {icon}
        </div>
        <span className={styles.label}>{label}</span>
        {badge > 0 && (
          <span className={styles.badge} style={badgeBg ? { background: badgeBg } : {}}>
            {badge}
          </span>
        )}
      </motion.button>
    )
  }

  return (
    <nav className={styles.rail}>
      {/* ── Main tabs ── */}
      <NavItem
        isActive={activeTab === 'tasks' && activeFilter === 'all'}
        onClick={() => handleTabClick('tasks')}
        icon={NAV_ICONS.tasks}
        label="All"
      />

      <NavItem
        isActive={activeTab === 'tasks' && activeFilter === 'done'}
        onClick={() => { onTab('tasks'); onFilter('done') }}
        icon={NAV_ICONS.done}
        label="Done"
        badge={doneCount}
        badgeBg="var(--green)"
      />

      <NavItem
        isActive={activeTab === 'tasks' && activeFilter === 'pending'}
        onClick={() => { onTab('tasks'); onFilter('pending') }}
        icon={NAV_ICONS.pending}
        label="Pending"
        badge={pendingCount}
      />

      <div className={styles.divider} />
      <div className={styles.sectionLabel}>Weeks</div>

      {weeks.map((w, i) => (
        <motion.button
          key={w.id}
          className={`${styles.item} ${activeTab === 'tasks' && activeFilter === w.id ? styles.on : ''}`}
          onClick={() => { onTab('tasks'); onFilter(w.id) }}
          title={`${w.label} — ${w.range_text}`}
          style={{ position: 'relative' }}
          whileHover={{ scale: 1.05, background: 'rgba(0,0,0,0.04)' }}
          whileTap={{ scale: 0.95 }}
        >
          <div className={styles.indicator} style={{ position: 'relative', zIndex: 1 }}>
            {activeTab === 'tasks' && activeFilter === w.id && (
              <motion.div
                layoutId="navRailActivePill"
                transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                style={{
                  position: 'absolute', inset: 0,
                  background: 'var(--md-secondary-container)',
                  borderRadius: '999px', zIndex: -1
                }}
              />
            )}
            <div className={styles.weekDot} style={{ background: w.color }} />
          </div>
          <span className={styles.labelSm}>W{i + 5}</span>
        </motion.button>
      ))}

      <div className={styles.divider} />

      <NavItem
        isActive={activeTab === 'analytics'}
        onClick={() => onTab('analytics')}
        icon={NAV_ICONS.analytics}
        label="Stats"
      />

      <NavItem
        isActive={activeTab === 'history'}
        onClick={() => onTab('history')}
        icon={NAV_ICONS.history}
        label="Log"
      />

      <div className={styles.divider} />

      <motion.button
        className={styles.item}
        onClick={onImport}
        title="Import content"
        whileHover={{ scale: 1.05, background: 'rgba(0,0,0,0.04)' }}
        whileTap={{ scale: 0.95 }}
      >
        <div className={styles.indicator}>{NAV_ICONS.import}</div>
        <span className={styles.label}>Import</span>
      </motion.button>
    </nav>
  )
}
