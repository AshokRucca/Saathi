// src/pages/DashboardPage.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { useSnack } from '../context/SnackContext'
import { AnimatePresence, motion } from 'framer-motion'
import api from '../utils/api'
import AppBar       from '../components/AppBar'
import NavRail      from '../components/NavRail'
import StatCards    from '../components/StatCards'
import ProgressBar  from '../components/ProgressBar'
import TaskList     from '../components/TaskList'
import AnalyticsTab from '../components/AnalyticsTab'
import HistoryTab   from '../components/HistoryTab'
import DetailSheet  from '../components/DetailSheet'
import ImportPanel  from '../components/ImportPanel'
import styles from './Dashboard.module.css'

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const { showSnack } = useSnack()

  const [weeks,       setWeeks]       = useState([])
  const [stats,       setStats]       = useState(null)
  const [activity,    setActivity]    = useState([])
  const [loading,     setLoading]     = useState(true)
  const [activeTab,   setActiveTab]   = useState('tasks')
  const [filter,      setFilter]      = useState('all')
  const [search,      setSearch]      = useState('')
  const [detailId,    setDetailId]    = useState(null)
  const [importOpen,  setImportOpen]  = useState(false)
  const [completing,  setCompleting]  = useState(new Set())

  // Load all data
  const loadData = useCallback(async () => {
    try {
      const [weeksRes, statsRes, actRes] = await Promise.all([
        api.get('/tasks/weeks'),
        api.get('/tasks/stats'),
        api.get('/tasks/activity'),
      ])
      setWeeks(weeksRes.data)
      setStats(statsRes.data)
      setActivity(actRes.data)
    } catch (err) {
      showSnack('Failed to load data. Please refresh.')
    } finally {
      setLoading(false)
    }
  }, [showSnack])

  useEffect(() => { loadData() }, [loadData])

  // Flat list of all posts (for detail navigation)
  const allPosts = weeks.flatMap(w => w.posts.map(p => ({ ...p, wlabel: w.label, wcolor: w.color, wrange: w.range_text })))

  async function toggleDone(postId) {
    if (completing.has(postId)) return
    setCompleting(s => new Set(s).add(postId))

    const post = allPosts.find(p => p.id === postId)
    const wasDone = post?.completed

    // Optimistic update
    setWeeks(prev => prev.map(w => ({
      ...w,
      posts: w.posts.map(p => p.id !== postId ? p : {
        ...p,
        completed: !wasDone,
        completed_at: wasDone ? null : new Date().toISOString()
      })
    })))

    try {
      if (wasDone) {
        await api.delete(`/tasks/complete/${postId}`)
        showSnack('Marked as pending ⏳')
      } else {
        await api.post(`/tasks/complete/${postId}`)
        showSnack('Task completed! ✅')
      }
      // Reload stats silently
      const [statsRes, actRes] = await Promise.all([api.get('/tasks/stats'), api.get('/tasks/activity')])
      setStats(statsRes.data)
      setActivity(actRes.data)
    } catch (err) {
      // Revert on error
      setWeeks(prev => prev.map(w => ({
        ...w,
        posts: w.posts.map(p => p.id !== postId ? p : { ...p, completed: wasDone, completed_at: post?.completed_at })
      })))
      showSnack('Action failed. Please try again.')
    } finally {
      setCompleting(s => { const n = new Set(s); n.delete(postId); return n })
    }
  }

  async function handleReset() {
    if (!confirm('Reset all completions? This cannot be undone.')) return
    await api.delete('/tasks/reset')
    await loadData()
    showSnack('All tasks reset ↺')
  }

  async function handleImport(weeksData) {
    try {
      const res = await api.post('/tasks/import', { weeks: weeksData })
      await loadData()
      showSnack(`Added ${res.data.added} posts to your calendar 🎉`)
      setImportOpen(false)
    } catch { showSnack('Import failed. Please try again.') }
  }

  if (loading) return (
    <motion.div
      style={{
        display:'flex',
        flexDirection:'column',
        alignItems:'center',
        justifyContent:'center',
        height:'100vh',
        gap:14,
        background: 'var(--md-surface)'
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, 5, -5, 0]
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      >
        <svg width="60" height="60" viewBox="0 0 80 100" fill="none" style={{ opacity: 0.8 }}>
          <ellipse cx="40" cy="88" rx="28" ry="8" fill="rgba(208,188,255,.5)"/>
          <rect x="26" y="40" width="28" height="48" rx="6" fill="rgba(208,188,255,.65)"/>
          <line x1="40" y1="40" x2="40" y2="24" stroke="rgba(255,255,255,.5)" strokeWidth="2"/>
          <g>
            <ellipse cx="40" cy="18" rx="8" ry="12" fill="#F5A623"/>
            <ellipse cx="40" cy="20" rx="5" ry="8" fill="#FFC857"/>
            <ellipse cx="40" cy="22" rx="2.5" ry="4" fill="#FFF4C2"/>
          </g>
        </svg>
      </motion.div>
      <motion.p
        style={{ fontSize: 14, color: 'var(--on2)', fontWeight: 500 }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        Loading your workspace…
      </motion.p>
    </motion.div>
  )

  return (
    <div className={styles.shell}>
      <AppBar
        user={user}
        stats={stats}
        onSearch={setSearch}
        search={search}
        onImport={() => setImportOpen(true)}
        onReset={handleReset}
        onLogout={logout}
        weeks={weeks}
        allPosts={allPosts}
      />

      <div className={styles.body}>
        <NavRail
          activeFilter={filter}
          activeTab={activeTab}
          onFilter={setFilter}
          onTab={setActiveTab}
          onImport={() => setImportOpen(true)}
          stats={stats}
          weeks={weeks}
        />

        <main className={styles.main}>
          {/* ── TASKS TAB ── */}
          <AnimatePresence mode="wait">
          {activeTab === 'tasks' && (
            <motion.div
              className={styles.tabContent}
              key="tasks"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            >
              {importOpen && (
                <ImportPanel
                  onImport={handleImport}
                  onClose={() => setImportOpen(false)}
                />
              )}
              <StatCards stats={stats} />
              <ProgressBar stats={stats} />
              <TaskList
                weeks={weeks}
                filter={filter}
                search={search}
                completing={completing}
                onToggle={toggleDone}
                onOpen={setDetailId}
                activeId={detailId}
              />
            </motion.div>
          )}

          {/* ── ANALYTICS TAB ── */}
          {activeTab === 'analytics' && (
            <motion.div
              className={styles.tabContent}
              key="analytics"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            >
              <AnalyticsTab stats={stats} activity={activity} user={user} />
            </motion.div>
          )}

          {/* ── HISTORY TAB ── */}
          {activeTab === 'history' && (
            <motion.div
              className={styles.tabContent}
              key="history"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            >
              <HistoryTab activity={activity} onClear={async () => {
                // History is read-only; just reload
                const res = await api.get('/tasks/activity')
                setActivity(res.data)
              }} />
            </motion.div>
          )}
          </AnimatePresence>
        </main>
      </div>

      {/* ── DETAIL SHEET ── */}
      {detailId && (
        <DetailSheet
          post={allPosts.find(p => p.id === detailId)}
          allPosts={allPosts}
          weeks={weeks}
          completing={completing}
          onToggle={toggleDone}
          onNav={setDetailId}
          onClose={() => setDetailId(null)}
        />
      )}
    </div>
  )
}
