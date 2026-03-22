// src/admin/pages/AdminMemberDetail.jsx
import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import adminApi from '../adminApi'
import { parseDate } from '../../utils/date'
import '../admin.css'
import styles from './AdminMemberDetail.module.css'

const ROLE_LABELS = {
  super_admin:'Super Admin', ceo:'CEO', head:'Head',
  graphic_designer:'Graphic Designer', member:'Member'
}
const ROLES       = ['ceo','head','graphic_designer','member']
const ROLE_COLORS = { super_admin:'#a78bfa', ceo:'#fbbf24', head:'#5b8dee', graphic_designer:'#34c88a', member:'#6b7280' }

export default function AdminMemberDetail() {
  const { id }       = useParams()
  const navigate     = useNavigate()
  const [member,  setMember]  = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')
  const [saving,  setSaving]  = useState(false)
  const [snack,   setSnack]   = useState('')
  const [form,    setForm]    = useState({ role:'', status:'' })

  useEffect(() => {
    adminApi.get(`/members/${id}`)
      .then(r => { setMember(r.data); setForm({ role: r.data.role, status: r.data.status }) })
      .catch(() => setError('Member not found'))
      .finally(() => setLoading(false))
  }, [id])

  async function saveChanges() {
    setSaving(true)
    try {
      const { data } = await adminApi.patch(`/members/${id}`, form)
      setMember(m => ({ ...m, ...data }))
      showSnack('Changes saved ✓')
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed')
    } finally { setSaving(false) }
  }

  async function deleteMember() {
    if (!confirm(`Delete ${member.name}? This cannot be undone.`)) return
    try {
      await adminApi.delete(`/members/${id}`)
      navigate('/admin/members', { replace: true })
    } catch { setError('Delete failed') }
  }

  function showSnack(msg) { setSnack(msg); setTimeout(() => setSnack(''), 2500) }

  if (loading) return (
    <div style={{display:'flex',justifyContent:'center',padding:60}}>
      <div className="adm-spinner" />
    </div>
  )
  if (error) return (
    <div>
      <div className="adm-error">{error}</div>
      <Link to="/admin/members" className="adm-btn adm-btn-ghost" style={{marginTop:12,display:'inline-flex'}}>← Back to Members</Link>
    </div>
  )
  if (!member) return null

  const joined  = parseDate(member.created_at)
  const lastIn  = parseDate(member.last_login)
  const pct     = member.total_posts > 0 ? Math.round(member.completed / member.total_posts * 100) : 0
  const initials = member.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2)

  return (
    <div>
      {/* Back */}
      <Link to="/admin/members" className={styles.back}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
        </svg>
        Back to Members
      </Link>

      <div className={styles.layout}>
        {/* ── Left: profile card ── */}
        <div className={styles.left}>
          <div className={styles.profileCard}>
            <div className={styles.avatarBig} style={{background: ROLE_COLORS[member.role]}}>
              {initials}
            </div>
            <div className={styles.profileName}>{member.name}</div>
            <div className={styles.profileEmail}>{member.email}</div>
            <div className={styles.profileBadges}>
              <span className={`role-badge role-${member.role}`}>{ROLE_LABELS[member.role]}</span>
              <span className={`status-badge status-${member.status}`}>{member.status}</span>
            </div>
            <div className="adm-divider" />
            <div className={styles.metaGrid}>
              {[
                { label:'Total Posts',  value: member.total_posts },
                { label:'Completed',    value: member.completed },
                { label:'Pending',      value: member.total_posts - member.completed },
                { label:'Sessions',     value: member.sessions || 0 },
              ].map(s => (
                <div key={s.label} className={styles.metaStat}>
                  <div className={styles.metaVal}>{s.value}</div>
                  <div className={styles.metaLbl}>{s.label}</div>
                </div>
              ))}
            </div>
            <div className="adm-divider" />
            {joined && (
              <div className={styles.dateRow}>
                <span>Joined</span>
                <span>{joined.toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'})}</span>
              </div>
            )}
            {lastIn && (
              <div className={styles.dateRow}>
                <span>Last login</span>
                <span>{lastIn.toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</span>
              </div>
            )}
          </div>

          {/* Edit panel */}
          <div className={styles.editCard}>
            <div className={styles.editTitle}>Edit Member</div>
            {error && <div className="adm-error" style={{marginBottom:12}}>{error}</div>}
            <div className="adm-field">
              <label className="adm-label">Role</label>
              <select className="adm-select" value={form.role}
                onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
              </select>
            </div>
            <div className="adm-field">
              <label className="adm-label">Status</label>
              <select className="adm-select" value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
            <div style={{display:'flex',gap:8}}>
              <button className="adm-btn adm-btn-primary" onClick={saveChanges}
                disabled={saving || (form.role === member.role && form.status === member.status)}
                style={{flex:1,justifyContent:'center'}}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
            <div className="adm-divider" />
            <button className="adm-btn adm-btn-danger" onClick={deleteMember}
              style={{width:'100%',justifyContent:'center'}}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
              </svg>
              Delete Member
            </button>
          </div>
        </div>

        {/* ── Right: stats & activity ── */}
        <div className={styles.right}>
          {/* Progress */}
          <div className={styles.progressCard}>
            <div className={styles.sectionTitle}>Task Progress</div>
            <div className={styles.progressRow}>
              <span className={styles.progressLabel}>Overall completion</span>
              <span className={styles.progressPct}>{pct}%</span>
            </div>
            <div className={styles.progressTrack}>
              <div className={styles.progressFill} style={{width:`${pct}%`}} />
            </div>
            <div className={styles.progressInfo}>
              {member.completed} of {member.total_posts} tasks complete
            </div>
          </div>

          {/* Week breakdown */}
          {member.weekStats?.length > 0 && (
            <div className={styles.weeksCard}>
              <div className={styles.sectionTitle}>Weekly Breakdown</div>
              {member.weekStats.map(w => (
                <div key={w.id} className={styles.weekRow}>
                  <span className={styles.weekLabel} style={{color: w.color}}>{w.label}</span>
                  <div className={styles.weekTrack}>
                    <div className={styles.weekFill} style={{width:`${w.pct}%`, background: w.color}} />
                  </div>
                  <span className={styles.weekCount} style={{color: w.color}}>{w.done}/{w.total}</span>
                  <span className={styles.weekPct}>{w.pct}%</span>
                </div>
              ))}
            </div>
          )}

          {/* Recent activity */}
          <div className={styles.activityCard}>
            <div className={styles.sectionTitle}>Recent Activity</div>
            {member.recentActivity?.length ? (
              <div className={styles.actList}>
                {member.recentActivity.map((a, i) => {
                  const d = parseDate(a.logged_at)
                  return (
                    <div key={i} className={styles.actRow}>
                      <div className={`${styles.actDot} ${a.action === 'completed' ? styles.dotGreen : a.action === 'undone' ? styles.dotRed : styles.dotYellow}`} />
                      <div className={styles.actBody}>
                        <div className={styles.actAction}>
                          {a.action === 'completed' ? '✓ Completed' :
                           a.action === 'undone'    ? '↩ Undone'   : '↺ Reset'}
                        </div>
                        {a.post_title && (
                          <div className={styles.actTitle}>
                            {a.post_title.length > 60 ? a.post_title.slice(0,60)+'…' : a.post_title}
                          </div>
                        )}
                      </div>
                      <div className={styles.actTime}>
                        {d ? d.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}) : ''}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="adm-empty" style={{padding:'20px 0'}}>
                <p>No activity yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Snackbar */}
      {snack && (
        <div style={{
          position:'fixed',bottom:24,left:'50%',transform:'translateX(-50%)',
          background:'#1a1d27',border:'1px solid rgba(52,200,138,.4)',
          color:'#34c88a',borderRadius:8,padding:'10px 20px',fontSize:14,
          boxShadow:'0 8px 32px rgba(0,0,0,.4)',zIndex:999,whiteSpace:'nowrap'
        }}>{snack}</div>
      )}
    </div>
  )
}
