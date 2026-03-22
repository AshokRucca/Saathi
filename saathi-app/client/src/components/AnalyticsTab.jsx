// src/components/AnalyticsTab.jsx
import React from 'react'
import { motion } from 'framer-motion'
import { toDateKey, fmtDate } from '../utils/date'
import styles from './AnalyticsTab.module.css'

export default function AnalyticsTab({ stats, activity, user }) {
  if (!stats) return null

  const todayKey  = toDateKey(new Date().toISOString())
  const todayDone = activity.filter(a =>
    a.action === 'completed' && toDateKey(a.logged_at) === todayKey
  ).length

  // 30-day heatmap
  const heatDays = Array.from({ length: 30 }, (_, i) => {
    const d   = new Date(Date.now() - (29 - i) * 86400000)
    const key = toDateKey(d.toISOString())
    const count = activity.filter(a =>
      a.action === 'completed' && toDateKey(a.logged_at) === key
    ).length
    return { key, count, label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) }
  })

  const badges = []
  if (stats.completed >= 1)                                badges.push({ label: 'First complete',   icon: '★', cls: 'gold'  })
  if (stats.completed >= Math.ceil(stats.total / 2))      badges.push({ label: 'Halfway there',    icon: '◆', cls: 'blue'  })
  if (stats.completed >= stats.total && stats.total > 0)  badges.push({ label: 'All done!',        icon: '✦', cls: 'green' })
  if (stats.streak >= 2)                                  badges.push({ label: `${stats.streak}d streak`, icon: '⬆', cls: 'gold' })
  if (stats.session_count >= 3)                           badges.push({ label: 'Regular user',     icon: '♦', cls: 'blue'  })
  if (stats.session_count >= 10)                          badges.push({ label: 'Power user',       icon: '⚡', cls: 'green' })

  return (
    <div className={styles.root}>

      {/* Quick stats */}
      <motion.div
        className={styles.quickStats}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, staggerChildren: 0.05 }}
      >
        {[
          { label: 'Today',    value: todayDone,              color: 'var(--green)'  },
          { label: 'Streak',   value: `${stats.streak}d`,    color: 'var(--yellow)' },
          { label: 'Sessions', value: stats.session_count,   color: 'var(--blue)'   },
          { label: 'Rate',     value: `${stats.pct}%`,       color: 'var(--purple)' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            className={styles.quickCard}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.05, type: 'spring', stiffness: 300, damping: 22 }}
            whileHover={{ scale: 1.03, y: -2 }}
          >
            <div className={styles.quickValue} style={{ color: s.color }}>{s.value}</div>
            <div className={styles.quickLabel}>{s.label}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* 30-day heatmap */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>30-day activity</div>
        <div className={styles.heatmap}>
          {heatDays.map(d => (
            <div
              key={d.key}
              className={styles.heatCell}
              data-count={Math.min(d.count, 3)}
              title={`${d.label}: ${d.count} task${d.count !== 1 ? 's' : ''} completed`}
            />
          ))}
        </div>
        <div className={styles.heatLegend}>
          <span>Less</span>
          {[0,1,2,3].map(n => <div key={n} className={styles.heatCell} data-count={String(n)} />)}
          <span>More</span>
        </div>
      </div>

      {/* Weekly progress */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Weekly breakdown</div>
        <div className={styles.weekBars}>
          {(stats.week_stats || []).map(w => (
            <div key={w.id} className={styles.wBar}>
              <span className={styles.wLabel} style={{ color: w.color }}>{w.label}</span>
              <div className={styles.wTrack}>
                <div className={styles.wFill} style={{ width: `${w.pct}%`, background: w.color }} />
              </div>
              <span className={styles.wCount} style={{ color: w.color }}>{w.done}/{w.total}</span>
              <span className={styles.wPct}>{w.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Achievements</div>
        {badges.length > 0 ? (
          <div className={styles.badges}>
            {badges.map(b => (
              <span key={b.label} className={`badge badge-${b.cls}`}>{b.icon} {b.label}</span>
            ))}
          </div>
        ) : (
          <p className={styles.empty}>Complete tasks to earn achievements</p>
        )}
      </div>

      {/* Account info */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Account</div>
        <div className={styles.accountCard}>
          <div className={styles.accountAvatar}>
            {user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2)}
          </div>
          <div>
            <div className={styles.accountName}>{user?.name}</div>
            <div className={styles.accountEmail}>{user?.email}</div>
            {user?.created_at && (
              <div className={styles.accountSince}>
                Member since {fmtDate(user.created_at, { day:'numeric', month:'long', year:'numeric' })}
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  )
}
