// src/admin/pages/AdminActivity.jsx
import React, { useEffect, useState, useMemo } from 'react'
import adminApi from '../adminApi'
import { parseDate } from '../../utils/date'
import '../admin.css'
import styles from './AdminActivity.module.css'

const ROLE_LABELS = {
  super_admin:'Super Admin', ceo:'CEO', head:'Head',
  graphic_designer:'Graphic Designer', member:'Member'
}
const ACTION_META = {
  completed:       { label:'Completed',     color:'#34c88a', bg:'rgba(52,200,138,.1)'  },
  undone:          { label:'Undone',         color:'#f05252', bg:'rgba(240,82,82,.1)'   },
  reset:           { label:'Reset All',      color:'#fbbf24', bg:'rgba(251,191,36,.1)'  },
  password_changed:{ label:'PW Changed',     color:'#a78bfa', bg:'rgba(167,139,250,.1)' },
  default:         { label:'Action',         color:'#8b93b0', bg:'rgba(139,147,176,.1)' },
}

export default function AdminActivity() {
  const [log,      setLog]      = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState('')
  const [search,   setSearch]   = useState('')
  const [action,   setAction]   = useState('all')
  const [role,     setRole]     = useState('all')

  useEffect(() => {
    adminApi.get('/activity')
      .then(r => setLog(r.data))
      .catch(() => setError('Failed to load activity'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return log.filter(a => {
      if (action !== 'all' && a.action !== action) return false
      if (role   !== 'all' && a.user_role !== role)   return false
      if (q && ![a.user_name, a.user_email, a.post_title].join(' ').toLowerCase().includes(q)) return false
      return true
    })
  }, [log, search, action, role])

  // Group by date
  const grouped = useMemo(() => {
    const groups = {}
    filtered.forEach(item => {
      const d    = parseDate(item.logged_at)
      const key  = d ? d.toDateString() : 'Unknown'
      if (!groups[key]) groups[key] = []
      groups[key].push(item)
    })
    return Object.entries(groups)
  }, [filtered])

  const today     = new Date().toDateString()
  const yesterday = new Date(Date.now()-86400000).toDateString()

  function dateLabel(key) {
    if (key === today)     return 'Today'
    if (key === yesterday) return 'Yesterday'
    try { return new Date(key).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'}) }
    catch { return key }
  }

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Activity Log</div>
          <div className="adm-page-sub">{log.length} events recorded · showing last 200</div>
        </div>
      </div>

      {error && <div className="adm-error">{error}</div>}

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"
            style={{position:'absolute',left:11,top:'50%',transform:'translateY(-50%)',color:'#5a6180'}}>
            <path d="M20.49 19l-5.73-5.73C15.53 12.2 16 10.91 16 9.5A6.5 6.5 0 1 0 9.5 16c1.41 0 2.7-.47 3.77-1.24L19 20.49 20.49 19zM5 9.5C5 7.01 7.01 5 9.5 5S14 7.01 14 9.5 11.99 14 9.5 14 5 11.99 5 9.5z"/>
          </svg>
          <input className={styles.searchInput} value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by member, task…" />
        </div>
        <select className={`adm-select ${styles.filterSelect}`} value={action}
          onChange={e => setAction(e.target.value)}>
          <option value="all">All Actions</option>
          <option value="completed">Completed</option>
          <option value="undone">Undone</option>
          <option value="reset">Reset</option>
        </select>
        <select className={`adm-select ${styles.filterSelect}`} value={role}
          onChange={e => setRole(e.target.value)}>
          <option value="all">All Roles</option>
          {['ceo','head','graphic_designer','member'].map(r =>
            <option key={r} value={r}>{ROLE_LABELS[r]}</option>
          )}
        </select>
        <span className={styles.resultCount}>{filtered.length} results</span>
      </div>

      {loading ? (
        <div style={{display:'flex',justifyContent:'center',padding:48}}>
          <div className="adm-spinner" />
        </div>
      ) : grouped.length === 0 ? (
        <div className="adm-empty">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
            <path d="M13 2.05v2.02c3.95.49 7 3.85 7 7.93 0 3.21-1.81 6-4.72 7.28L13 17v5h5l-1.22-1.22C19.91 19.07 22 15.76 22 12c0-5.18-3.95-9.45-9-9.95zM11 2.05C5.95 2.55 2 6.82 2 12c0 3.76 2.09 7.07 5.22 8.78L6 22h5V2.05zM11 17.93c-2.83-.48-5-2.95-5-5.93 0-2.27 1.28-4.36 3.29-5.45L11 8.28V17.93z"/>
          </svg>
          <p>No activity matches your filters.</p>
        </div>
      ) : (
        <div className={styles.groups}>
          {grouped.map(([dateKey, items]) => (
            <div key={dateKey} className={styles.group}>
              <div className={styles.dateHeader}>
                <span className={styles.dateLabel}>{dateLabel(dateKey)}</span>
                <span className={styles.dateSep} />
                <span className={styles.dateCount}>{items.length} event{items.length !== 1 ? 's' : ''}</span>
              </div>
              <div className={styles.items}>
                {items.map((a, i) => {
                  const d    = parseDate(a.logged_at)
                  const meta = ACTION_META[a.action] || ACTION_META.default
                  return (
                    <div key={i} className={styles.item}>
                      <div className={styles.itemDot} style={{background: meta.color}} />
                      <div className={styles.itemBody}>
                        <div className={styles.itemTop}>
                          <span className={styles.memberName}>{a.user_name}</span>
                          <span className={`role-badge role-${a.user_role}`} style={{fontSize:10}}>
                            {ROLE_LABELS[a.user_role] || a.user_role}
                          </span>
                          <span className={styles.actionBadge}
                            style={{background: meta.bg, color: meta.color}}>
                            {meta.label}
                          </span>
                        </div>
                        {a.post_title && (
                          <div className={styles.taskTitle}>{a.post_title}</div>
                        )}
                        <div className={styles.memberEmail}>{a.user_email}</div>
                      </div>
                      <div className={styles.itemTime}>
                        {d ? d.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}) : ''}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
