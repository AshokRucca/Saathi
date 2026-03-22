// src/admin/pages/AdminMembers.jsx
import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import adminApi from '../adminApi'
import { parseDate } from '../../utils/date'
import '../admin.css'
import styles from './AdminMembers.module.css'

const ROLES = ['ceo','head','graphic_designer','member']
const ROLE_LABELS = {
  super_admin:'Super Admin', ceo:'CEO', head:'Head',
  graphic_designer:'Graphic Designer', member:'Member'
}
const ROLE_DESC = {
  ceo:              'Full access to all tasks and team data',
  head:             'Full access to all tasks and team data',
  graphic_designer: 'Access to own tasks and content',
  member:           'Access to own tasks only',
}

export default function AdminMembers() {
  const [members,  setMembers]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState('')
  const [search,   setSearch]   = useState('')
  const [roleFilter, setRoleFilter] = useState('all')

  // Modals
  const [addOpen,  setAddOpen]  = useState(false)
  const [editMember, setEditMember] = useState(null)   // member obj to edit
  const [delMember,  setDelMember]  = useState(null)   // member obj to delete
  const [pwdMember,  setPwdMember]  = useState(null)   // member obj to reset pw

  const load = useCallback(() => {
    setLoading(true)
    adminApi.get('/members')
      .then(r => setMembers(r.data))
      .catch(() => setError('Failed to load members'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = members.filter(m => {
    const matchRole = roleFilter === 'all' || m.role === roleFilter
    const q = search.toLowerCase()
    const matchSearch = !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)
    return matchRole && matchSearch
  })

  function onAdded(member) { setMembers(p => [member, ...p]); setAddOpen(false) }
  function onEdited(member) { setMembers(p => p.map(m => m.id === member.id ? { ...m, ...member } : m)); setEditMember(null) }
  function onDeleted(id)    { setMembers(p => p.filter(m => m.id !== id)); setDelMember(null) }

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Members</div>
          <div className="adm-page-sub">{members.length} total members across all roles</div>
        </div>
        <button className="adm-btn adm-btn-primary" onClick={() => setAddOpen(true)}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
          </svg>
          Add Member
        </button>
      </div>

      {error && <div className="adm-error">{error}</div>}

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'#5a6180'}}>
            <path d="M20.49 19l-5.73-5.73C15.53 12.2 16 10.91 16 9.5A6.5 6.5 0 1 0 9.5 16c1.41 0 2.7-.47 3.77-1.24L19 20.49 20.49 19zM5 9.5C5 7.01 7.01 5 9.5 5S14 7.01 14 9.5 11.99 14 9.5 14 5 11.99 5 9.5z"/>
          </svg>
          <input className={styles.searchInput} value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email…" />
        </div>
        <div className={styles.rolePills}>
          {['all','ceo','head','graphic_designer','member'].map(r => (
            <button key={r}
              className={`${styles.rolePill} ${roleFilter === r ? styles.rolePillOn : ''}`}
              onClick={() => setRoleFilter(r)}>
              {r === 'all' ? `All (${members.length})` : ROLE_LABELS[r]}
            </button>
          ))}
        </div>
      </div>

      {/* Members table */}
      {loading ? (
        <div style={{display:'flex',justifyContent:'center',padding:48}}>
          <div className="adm-spinner" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="adm-empty">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
          </svg>
          <p>{search ? 'No members match your search.' : 'No members yet. Add your first member.'}</p>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className="adm-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Role</th>
                <th>Status</th>
                <th>Tasks</th>
                <th>Sessions</th>
                <th>Joined</th>
                <th>Last Active</th>
                <th style={{textAlign:'right'}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(m => {
                const joined  = parseDate(m.created_at)
                const active  = parseDate(m.last_login)
                const pct     = m.total_posts > 0 ? Math.round(m.completed / m.total_posts * 100) : 0
                return (
                  <tr key={m.id}>
                    <td>
                      <div className={styles.memberCell}>
                        <div className={styles.memberAvatar}
                          style={{background: roleColor(m.role)}}>
                          {m.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <Link to={`/admin/members/${m.id}`} className={styles.memberName}>
                            {m.name}
                          </Link>
                          <div className={styles.memberEmail}>{m.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className={`role-badge role-${m.role}`}>{ROLE_LABELS[m.role] || m.role}</span></td>
                    <td><span className={`status-badge status-${m.status}`}>{m.status}</span></td>
                    <td>
                      <div className={styles.taskCell}>
                        <span className={styles.taskCount}>{m.completed}/{m.total_posts}</span>
                        <div className={styles.taskBar}>
                          <div className={styles.taskBarFill} style={{width:`${pct}%`}} />
                        </div>
                        <span className={styles.taskPct}>{pct}%</span>
                      </div>
                    </td>
                    <td style={{color:'#8b93b0'}}>{m.sessions || 0}</td>
                    <td style={{color:'#8b93b0',fontSize:12,whiteSpace:'nowrap'}}>
                      {joined ? joined.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '—'}
                    </td>
                    <td style={{color:'#8b93b0',fontSize:12,whiteSpace:'nowrap'}}>
                      {active ? active.toLocaleDateString('en-IN',{day:'2-digit',month:'short'}) : 'Never'}
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <button className="adm-btn adm-btn-ghost adm-btn-sm"
                          onClick={() => setEditMember(m)} title="Edit role/status">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                          </svg>
                          Edit
                        </button>
                        <button className="adm-btn adm-btn-ghost adm-btn-sm"
                          onClick={() => setPwdMember(m)} title="Reset password">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                          </svg>
                          Reset PW
                        </button>
                        <button className="adm-btn adm-btn-danger adm-btn-sm"
                          onClick={() => setDelMember(m)}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                          </svg>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Member Modal */}
      {addOpen  && <AddMemberModal  onClose={() => setAddOpen(false)}  onSaved={onAdded} />}
      {editMember && <EditMemberModal member={editMember} onClose={() => setEditMember(null)} onSaved={onEdited} />}
      {delMember  && <DeleteModal   member={delMember}  onClose={() => setDelMember(null)} onDeleted={onDeleted} />}
      {pwdMember  && <ResetPwdModal member={pwdMember}  onClose={() => setPwdMember(null)} />}
    </div>
  )
}

function roleColor(role) {
  const map = { super_admin:'#a78bfa', ceo:'#f59e0b', head:'#5b8dee', graphic_designer:'#34c88a', member:'#6b7280' }
  return map[role] || '#6b7280'
}

// ── ADD MEMBER MODAL ──────────────────────────────────────────────────────
function AddMemberModal({ onClose, onSaved }) {
  const [form,    setForm]    = useState({ name:'', email:'', password:'', role:'member' })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  async function submit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const { data } = await adminApi.post('/members', form)
      onSaved(data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add member')
    } finally { setLoading(false) }
  }

  return (
    <div className="adm-modal-backdrop" onClick={e => e.target.classList.contains('adm-modal-backdrop') && onClose()}>
      <div className="adm-modal">
        <div className="adm-modal-header">
          <div className="adm-modal-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style={{marginRight:8,verticalAlign:'middle'}}>
              <path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
            Add New Member
          </div>
          <button className="adm-close" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="adm-modal-body">
            {error && <div className="adm-error">{error}</div>}
            <div className="adm-field-row">
              <div className="adm-field">
                <label className="adm-label">Full Name</label>
                <input className="adm-input" name="name" value={form.name} onChange={handle}
                  placeholder="e.g. Priya Sharma" required autoFocus />
              </div>
              <div className="adm-field">
                <label className="adm-label">Email Address</label>
                <input className="adm-input" type="email" name="email" value={form.email} onChange={handle}
                  placeholder="priya@saathi.com" required />
              </div>
            </div>
            <div className="adm-field-row">
              <div className="adm-field">
                <label className="adm-label">Password (min 6 chars)</label>
                <input className="adm-input" type="password" name="password" value={form.password} onChange={handle}
                  placeholder="Temporary password" required minLength={6} />
              </div>
              <div className="adm-field">
                <label className="adm-label">Role</label>
                <select className="adm-select" name="role" value={form.role} onChange={handle}>
                  {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                </select>
              </div>
            </div>
            {form.role && ROLE_DESC[form.role] && (
              <div style={{
                background:'rgba(91,141,238,.08)', border:'1px solid rgba(91,141,238,.2)',
                borderRadius:8, padding:'10px 14px', fontSize:12, color:'#8b93b0', display:'flex', gap:8
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#5b8dee" style={{flexShrink:0,marginTop:1}}>
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                </svg>
                <span><strong style={{color:'#5b8dee'}}>{ROLE_LABELS[form.role]}:</strong> {ROLE_DESC[form.role]}</span>
              </div>
            )}
          </div>
          <div className="adm-modal-footer">
            <button type="button" className="adm-btn adm-btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="adm-btn adm-btn-primary" disabled={loading}>
              {loading ? 'Adding…' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── EDIT MEMBER MODAL ─────────────────────────────────────────────────────
function EditMemberModal({ member, onClose, onSaved }) {
  const [form,    setForm]    = useState({ name: member.name, role: member.role, status: member.status })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  async function submit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const { data } = await adminApi.patch(`/members/${member.id}`, form)
      onSaved(data)
    } catch (err) {
      setError(err.response?.data?.error || 'Update failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="adm-modal-backdrop" onClick={e => e.target.classList.contains('adm-modal-backdrop') && onClose()}>
      <div className="adm-modal">
        <div className="adm-modal-header">
          <div className="adm-modal-title">Edit Member</div>
          <button className="adm-close" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="adm-modal-body">
            {error && <div className="adm-error">{error}</div>}
            <div style={{display:'flex',alignItems:'center',gap:12,padding:'0 0 16px',borderBottom:'1px solid rgba(255,255,255,.06)',marginBottom:16}}>
              <div style={{width:44,height:44,borderRadius:'50%',background:roleColor(member.role),display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,fontWeight:700,color:'#fff',flexShrink:0}}>
                {member.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{fontSize:14,fontWeight:600,color:'#e8eaf6'}}>{member.name}</div>
                <div style={{fontSize:12,color:'#8b93b0'}}>{member.email}</div>
              </div>
            </div>
            <div className="adm-field">
              <label className="adm-label">Display Name</label>
              <input className="adm-input" name="name" value={form.name} onChange={handle} required />
            </div>
            <div className="adm-field-row">
              <div className="adm-field">
                <label className="adm-label">Role</label>
                <select className="adm-select" name="role" value={form.role} onChange={handle}>
                  {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                </select>
                {form.role && ROLE_DESC[form.role] && (
                  <div style={{fontSize:11,color:'#5a6180',marginTop:5}}>{ROLE_DESC[form.role]}</div>
                )}
              </div>
              <div className="adm-field">
                <label className="adm-label">Status</label>
                <select className="adm-select" name="status" value={form.status} onChange={handle}>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>
          </div>
          <div className="adm-modal-footer">
            <button type="button" className="adm-btn adm-btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="adm-btn adm-btn-primary" disabled={loading}>
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── DELETE MODAL ──────────────────────────────────────────────────────────
function DeleteModal({ member, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  async function confirm() {
    setLoading(true); setError('')
    try {
      await adminApi.delete(`/members/${member.id}`)
      onDeleted(member.id)
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="adm-modal-backdrop">
      <div className="adm-modal">
        <div className="adm-modal-header">
          <div className="adm-modal-title" style={{color:'#f05252'}}>Delete Member</div>
          <button className="adm-close" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
          </button>
        </div>
        <div className="adm-modal-body">
          {error && <div className="adm-error">{error}</div>}
          <div style={{background:'rgba(240,82,82,.08)',border:'1px solid rgba(240,82,82,.2)',borderRadius:10,padding:'14px 16px',marginBottom:16}}>
            <div style={{fontWeight:600,color:'#f05252',marginBottom:4}}>⚠ This action is permanent</div>
            <div style={{fontSize:13,color:'#c4c9e0',lineHeight:1.6}}>
              Deleting <strong>{member.name}</strong> will remove their account, all their task completions, and activity history. This cannot be undone.
            </div>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:12,padding:'12px',background:'rgba(255,255,255,.03)',borderRadius:8}}>
            <div style={{width:38,height:38,borderRadius:'50%',background:roleColor(member.role),display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,fontWeight:700,color:'#fff'}}>
              {member.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{fontWeight:600,color:'#e8eaf6'}}>{member.name}</div>
              <div style={{fontSize:12,color:'#8b93b0'}}>{member.email} · <span className={`role-badge role-${member.role}`}>{ROLE_LABELS[member.role]}</span></div>
            </div>
          </div>
        </div>
        <div className="adm-modal-footer">
          <button className="adm-btn adm-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="adm-btn adm-btn-danger" onClick={confirm} disabled={loading}
            style={{background:'#f05252',color:'#fff',borderColor:'#f05252'}}>
            {loading ? 'Deleting…' : 'Yes, Delete Member'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── RESET PASSWORD MODAL ──────────────────────────────────────────────────
function ResetPwdModal({ member, onClose }) {
  const [pwd,     setPwd]     = useState('')
  const [confirm, setConfirm] = useState('')
  const [error,   setError]   = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault(); setError(''); setSuccess('')
    if (pwd !== confirm) return setError('Passwords do not match')
    if (pwd.length < 6)  return setError('Password must be at least 6 characters')
    setLoading(true)
    try {
      await adminApi.post(`/members/${member.id}/reset-password`, { newPassword: pwd })
      setSuccess('Password reset successfully!')
      setPwd(''); setConfirm('')
    } catch (err) {
      setError(err.response?.data?.error || 'Reset failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="adm-modal-backdrop" onClick={e => e.target.classList.contains('adm-modal-backdrop') && onClose()}>
      <div className="adm-modal">
        <div className="adm-modal-header">
          <div className="adm-modal-title">Reset Password</div>
          <button className="adm-close" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="adm-modal-body">
            {error   && <div className="adm-error">{error}</div>}
            {success && <div className="adm-success">{success}</div>}
            <div style={{fontSize:13,color:'#8b93b0',marginBottom:16}}>
              Setting a new password for <strong style={{color:'#e8eaf6'}}>{member.name}</strong> ({member.email})
            </div>
            <div className="adm-field">
              <label className="adm-label">New Password</label>
              <input className="adm-input" type="password" value={pwd}
                onChange={e => setPwd(e.target.value)} placeholder="Min. 6 characters" required autoFocus />
            </div>
            <div className="adm-field">
              <label className="adm-label">Confirm Password</label>
              <input className={`adm-input ${confirm && confirm !== pwd ? 'error' : ''}`}
                type="password" value={confirm}
                onChange={e => setConfirm(e.target.value)} placeholder="Repeat password" required />
            </div>
          </div>
          <div className="adm-modal-footer">
            <button type="button" className="adm-btn adm-btn-ghost" onClick={onClose}>Close</button>
            <button type="submit" className="adm-btn adm-btn-primary" disabled={loading}>
              {loading ? 'Resetting…' : 'Reset Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
