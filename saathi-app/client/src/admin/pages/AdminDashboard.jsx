// src/admin/pages/AdminDashboard.jsx
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import adminApi from '../adminApi'
import { parseDate } from '../../utils/date'
import '../admin.css'
import styles from './AdminDashboard.module.css'

const ROLE_LABELS = {
  super_admin: 'Super Admin', ceo: 'CEO', head: 'Head',
  graphic_designer: 'Graphic Designer', member: 'Member'
}

export default function AdminDashboard() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  useEffect(() => {
    adminApi.get('/dashboard')
      .then(r => setData(r.data))
      .catch(() => setError('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',padding:60,gap:12}}>
      <div className="adm-spinner" />
      <span style={{color:'#8b93b0',fontSize:13}}>Loading dashboard…</span>
    </div>
  )
  if (error) return <div className="adm-error" style={{margin:0}}>{error}</div>
  if (!data)  return null

  const pct = data.totalPosts > 0 ? Math.round(data.totalDone / data.totalPosts * 100) : 0

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Dashboard</div>
          <div className="adm-page-sub">Platform overview — all members &amp; activity</div>
        </div>
        <Link to="/admin/members" className="adm-btn adm-btn-primary">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
          </svg>
          Manage Members
        </Link>
      </div>

      {/* Stat cards */}
      <div className={styles.statGrid}>
        {[
          { label:'Total Members',  value: data.totalUsers,    color:'#5b8dee', icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg> },
          { label:'Active Members', value: data.activeUsers,   color:'#34c88a', icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg> },
          { label:'Total Posts',    value: data.totalPosts,    color:'#a78bfa', icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14H7v-2h5v2zm5-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg> },
          { label:'Tasks Completed',value: data.totalDone,     color:'#fbbf24', icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> },
          { label:'New This Week',  value: data.recentSignups, color:'#f97316', icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg> },
          { label:'Completion Rate',value: pct + '%',          color:'#34c88a', icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg> },
        ].map(s => (
          <div key={s.label} className={styles.statCard}>
            <div className={styles.statIcon} style={{background: s.color + '18', color: s.color}}>{s.icon}</div>
            <div className={styles.statVal} style={{color: s.color}}>{s.value}</div>
            <div className={styles.statLbl}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className={styles.twoCol}>
        {/* Role breakdown */}
        <div className={styles.panel}>
          <div className={styles.panelTitle}>Members by Role</div>
          <div className={styles.roleList}>
            {['super_admin','ceo','head','graphic_designer','member'].map(role => {
              const found = data.roleBreakdown?.find(r => r.role === role)
              const count = found?.n || 0
              const total = data.totalUsers || 1
              const pctR  = Math.round(count / total * 100)
              const colors = {
                super_admin:'#a78bfa', ceo:'#fbbf24', head:'#5b8dee',
                graphic_designer:'#34c88a', member:'#8b93b0'
              }
              return (
                <div key={role} className={styles.roleRow}>
                  <div className={`role-badge role-${role}`} style={{minWidth:130}}>
                    {ROLE_LABELS[role]}
                  </div>
                  <div className={styles.roleBar}>
                    <div className={styles.roleBarFill} style={{width:`${pctR}%`, background: colors[role]}} />
                  </div>
                  <span className={styles.roleCount}>{count}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Completion by role */}
        <div className={styles.panel}>
          <div className={styles.panelTitle}>Completions by Role</div>
          <div className={styles.roleList}>
            {data.completionByRole?.length ? data.completionByRole.map(r => (
              <div key={r.role} className={styles.roleRow}>
                <div className={`role-badge role-${r.role}`} style={{minWidth:130}}>
                  {ROLE_LABELS[r.role] || r.role}
                </div>
                <div className={styles.roleBar}>
                  <div className={styles.roleBarFill}
                    style={{
                      width: `${Math.min(100, Math.round(r.completions / (data.totalDone || 1) * 100))}%`,
                      background:'#34c88a'
                    }} />
                </div>
                <span className={styles.roleCount}>{r.completions}</span>
              </div>
            )) : (
              <div className="adm-empty" style={{padding:'20px 0'}}>
                <p>No completions yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className={styles.panel} style={{marginTop:16}}>
        <div className={styles.panelHeader}>
          <div className={styles.panelTitle}>Recent Activity</div>
          <Link to="/admin/activity" className="adm-btn adm-btn-ghost adm-btn-sm">View all →</Link>
        </div>
        {data.recentActivity?.length ? (
          <table className="adm-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Role</th>
                <th>Action</th>
                <th>Task</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {data.recentActivity.slice(0,10).map((a, i) => {
                const d = parseDate(a.logged_at)
                return (
                  <tr key={i}>
                    <td style={{fontWeight:500,color:'#e8eaf6'}}>{a.user_name}</td>
                    <td><span className={`role-badge role-${a.role}`}>{ROLE_LABELS[a.role] || a.role}</span></td>
                    <td>
                      <span className={`status-badge ${a.action === 'completed' ? 'status-active' : 'status-suspended'}`}
                        style={a.action === 'reset' ? {background:'rgba(251,191,36,.1)',color:'#fbbf24'} : {}}>
                        {a.action === 'completed' ? '✓ Done' : a.action === 'undone' ? '↩ Undone' : '↺ Reset'}
                      </span>
                    </td>
                    <td style={{maxWidth:280}}>
                      <span style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',display:'block'}}>
                        {a.post_title || '—'}
                      </span>
                    </td>
                    <td style={{color:'#5a6180',whiteSpace:'nowrap',fontSize:12}}>
                      {d ? d.toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}) : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <div className="adm-empty"><p>No activity yet</p></div>
        )}
      </div>
    </div>
  )
}
