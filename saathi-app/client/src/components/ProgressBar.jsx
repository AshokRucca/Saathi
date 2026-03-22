// src/components/ProgressBar.jsx
import React from 'react'
import { motion } from 'framer-motion'
import styles from './ProgressBar.module.css'

export default function ProgressBar({ stats }) {
  if (!stats) return null
  const { total, completed, pending, pct, streak, week_stats } = stats

  return (
    <motion.div
      className={styles.wrap}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22, delay: 0.2 }}
    >
      <div className={styles.info}>
        <div className={styles.topRow}>
          <span className={styles.label}>Monthly Progress</span>
          <motion.span
            className={styles.pct}
            key={pct}
            initial={{ scale: 1.2, color: 'var(--md-primary)' }}
            animate={{ scale: 1, color: 'var(--md-on-surface)' }}
            transition={{ duration: 0.3 }}
          >
            {pct}%
          </motion.span>
        </div>
        <div className={styles.track}>
          <motion.div
            className={styles.fill}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 60, damping: 18, delay: 0.3 }}
          />
        </div>
        <div className={styles.subRow}>
          <span className={styles.sub}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="var(--green)"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
            <span className={styles.subVal}>{completed}</span> done
          </span>
          <span className={styles.sub}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="var(--amber)"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/></svg>
            <span className={styles.subVal}>{pending}</span> pending
          </span>
          <span className={styles.sub}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="var(--on3)"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14H7v-2h5v2zm5-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
            <span className={styles.subVal}>{total}</span> total
          </span>
        </div>
      </div>

      {/* Week mini bars */}
      {week_stats?.length > 0 && (
        <div className={styles.weekBars}>
          {week_stats.map((w, i) => (
            <motion.div
              key={w.id}
              className={styles.weekBar}
              initial={{ scaleY: 0, opacity: 0 }}
              animate={{ scaleY: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.4 + i * 0.1 }}
              style={{
                height: `${Math.max(8, w.pct * 0.4)}px`,
                background: w.color,
                transformOrigin: 'bottom',
              }}
              title={`${w.label}: ${w.pct}%`}
            />
          ))}
        </div>
      )}

      {/* Streak */}
      {streak > 0 && (
        <motion.div
          className={styles.streakBadge}
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15, delay: 0.5 }}
        >
          <div className={styles.streakIcon}>🔥</div>
          <div className={styles.streakNum}>{streak}</div>
          <div className={styles.streakLabel}>Day Streak</div>
        </motion.div>
      )}
    </motion.div>
  )
}
