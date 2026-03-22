// src/components/HistoryTab.jsx
import React from 'react'
import { motion } from 'framer-motion'
import styles from './HistoryTab.module.css'

export default function HistoryTab({ activity }) {
  if (!activity.length) {
    return (
      <div className={styles.empty}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="var(--outline)">
          <path d="M13 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 16c-3.87 0-7-3.13-7-7h2c0 2.76 2.24 5 5 5s5-2.24 5-5-2.24-5-5-5c-1.38 0-2.63.56-3.54 1.46L11 11H4V4l2.51 2.51C7.79 5.28 9.3 4.5 11 4.21V3A9 9 0 0 0 4 12c0 4.97 4.03 9 9 9s9-4.03 9-9h-2c0 3.87-3.13 7-7 7z"/>
        </svg>
        <p>No activity yet — start completing tasks to see your history here.</p>
      </div>
    )
  }

  // Group by date - handle SQLite datetime format "2026-03-16 10:30:00"
  const groups = {}
  for (const item of activity) {
    const rawDate = item.logged_at ? item.logged_at.replace(' ', 'T') : null
    const date = rawDate ? new Date(rawDate).toDateString() : 'Unknown'
    if (!groups[date]) groups[date] = []
    groups[date].push(item)
  }

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <div className={styles.title}>Activity Log</div>
        <span className={styles.count}>{activity.length} events</span>
      </div>

      {Object.entries(groups).map(([date, items], gIdx) => (
        <motion.div
          key={date}
          className={styles.group}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: gIdx * 0.08, type: 'spring', stiffness: 280, damping: 22 }}
        >
          <div className={styles.dateHeader}>
            {date === new Date().toDateString() ? 'Today' :
             date === new Date(Date.now()-86400000).toDateString() ? 'Yesterday' :
             new Date(date).toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long' })}
            <span className={styles.dateCount}>{items.length} events</span>
          </div>
          <div className={styles.items}>
            {items.map((item, i) => (
              <motion.div
                key={i}
                className={styles.item}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: (gIdx * 0.08) + (i * 0.03), type: 'spring', stiffness: 300, damping: 22 }}
                whileHover={{ background: 'rgba(0,0,0,0.02)' }}
              >
                <div className={`${styles.dot} ${item.action === 'completed' ? styles.dotDone : item.action === 'reset' ? styles.dotReset : styles.dotUndo}`} />
                <div className={styles.itemBody}>
                  <div className={styles.itemAction}>
                    {item.action === 'completed' ? '✓ Completed' :
                     item.action === 'undone'    ? '↩ Undone' :
                     item.action === 'reset'     ? '↺ Reset all' : item.action}
                  </div>
                  {item.post_title && (
                    <div className={styles.itemTitle}>
                      {item.post_title.length > 70 ? item.post_title.slice(0, 70) + '…' : item.post_title}
                    </div>
                  )}
                </div>
                <div className={styles.itemTime}>
                  {item.logged_at ? new Date(item.logged_at.replace(' ','T')).toLocaleTimeString('en-IN', {
                    hour: '2-digit', minute: '2-digit'
                  }) : ''}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  )
}
