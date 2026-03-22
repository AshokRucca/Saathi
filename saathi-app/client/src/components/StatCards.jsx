// src/components/StatCards.jsx
import React, { useEffect, useRef, useState } from 'react'
import styles from './StatCards.module.css'
import { motion } from 'framer-motion'

// Animated number counter
function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0)
  const ref = useRef(null)

  useEffect(() => {
    if (value === undefined || value === null) return
    const n = parseInt(value, 10) || 0
    let start = 0
    const dur = 700
    const step = ts => {
      if (!ref.current) return
      const el = ref.current
      if (!el._startTs) el._startTs = ts
      const prog = Math.min((ts - el._startTs) / dur, 1)
      const eased = 1 - Math.pow(1 - prog, 3)
      setDisplay(Math.round(eased * n))
      if (prog < 1) requestAnimationFrame(step)
    }
    ref.current._startTs = null
    requestAnimationFrame(step)
  }, [value])

  return <span ref={ref}>{display}</span>
}

export default function StatCards({ stats }) {
  if (!stats) return null

  const cards = [
    {
      label: 'Total Posts',
      value: stats.total,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14H7v-2h5v2zm5-4H7v-2h10v2zm0-4H7V7h10v2z"/>
        </svg>
      ),
      colorClass: styles['c-purple'],
      delay: '0ms',
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
        </svg>
      ),
      colorClass: styles['c-green'],
      delay: '60ms',
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/>
        </svg>
      ),
      colorClass: styles['c-amber'],
      delay: '120ms',
    },
    {
      label: 'Progress',
      value: stats.pct,
      suffix: '%',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>
        </svg>
      ),
      colorClass: stats.pct >= 80 ? styles['c-green'] : styles['c-purple'],
      delay: '180ms',
    },
  ]

  return (
    <div className={styles.grid}>
      {cards.map((card, idx) => (
        <motion.div
          key={card.label}
          className={`${styles.card} ${card.colorClass}`}
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25, delay: idx * 0.08 }}
          whileHover={{ scale: 1.03, y: -4, transition: { type: 'spring', stiffness: 400, damping: 20 } }}
          whileTap={{ scale: 0.98 }}
        >
          <div className={styles.iconRow}>
            <div className={styles.icon}>{card.icon}</div>
            {card.label === 'Completed' && stats.streak > 0 && (
              <span className={`${styles.trend} ${styles.trendUp}`}>
                🔥 {stats.streak}d
              </span>
            )}
            {card.label === 'Progress' && (
              <span className={`${styles.trend} ${stats.pct >= 50 ? styles.trendUp : styles.trendFlat}`}>
                {stats.pct >= 50 ? '↑' : '→'} {stats.pct >= 50 ? 'Good' : 'Going'}
              </span>
            )}
          </div>
          <div className={styles.value}>
            <AnimatedNumber value={card.value} />{card.suffix || ''}
          </div>
          <div className={styles.label}>{card.label}</div>
        </motion.div>
      ))}
    </div>
  )
}
