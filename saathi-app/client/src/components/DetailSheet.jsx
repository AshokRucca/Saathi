// src/components/DetailSheet.jsx
import React, { useEffect } from 'react'
import { fmtDateTime } from '../utils/date'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './DetailSheet.module.css'

const sheetVariants = {
  hidden: { opacity: 0, y: 60, scale: 0.96, filter: 'blur(10px)' },
  visible: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 300, damping: 25 } },
  exit: { opacity: 0, y: 40, scale: 0.96, filter: 'blur(8px)', transition: { duration: 0.2 } }
}

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2 } }
}

const itemVariants = {
  hidden: { opacity: 0, x: -12 },
  visible: (i) => ({ opacity: 1, x: 0, transition: { delay: i * 0.05, duration: 0.3 } })
}

export default function DetailSheet({ post, allPosts, weeks, completing, onToggle, onNav, onClose }) {
  const idx    = allPosts.findIndex(p => p.id === post?.id)
  const week   = weeks.find(w => w.id === post?.week_id)
  const isDone = post?.completed

  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  if (!post) return null

  const hashTags = (post.hashtags || '').split(/\s+/).filter(h => h.startsWith('#'))

  function copyPost() {
    const text = [
      `📅 ${post.date_label} at ${post.time_label}`,
      `📌 Type: ${post.type_label}`,
      `📣 Topic: ${post.topic}`,
      `💡 Message: ${post.key_msg}`,
      `🎯 CTA: "${post.cta}"`,
      `🏷 ${post.hashtags}`,
      `🖼 Visual: ${post.visual}`,
    ].join('\n')
    navigator.clipboard.writeText(text).catch(() => {})
  }

  return (
    <AnimatePresence>
      <motion.div
        className={styles.backdrop}
        variants={backdropVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className={styles.sheet}
          variants={sheetVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >

        {/* Top bar */}
        <div className={styles.topBar}>
          <button className="btn-icon" onClick={onClose} title="Close (Esc)">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
            </svg>
          </button>
          <span className={styles.topTitle}>
            {(post.wlabel || week?.label || '')} · {post.date_label?.split(',')[0]}
          </span>
          <button className="btn-icon" onClick={copyPost} title="Copy post details">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
            </svg>
          </button>
        </div>

        {/* Hero */}
        <div className={styles.hero}>
          <div
            className={styles.weekPill}
            style={{
              background: `${post.wcolor || week?.color || '#1a73e8'}18`,
              color:       post.wcolor  || week?.color || '#1a73e8',
              border:     `1px solid ${post.wcolor || week?.color || '#1a73e8'}40`
            }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z"/>
            </svg>
            {post.wlabel || week?.label} — {post.wrange || week?.range_text}
          </div>
          <div className={styles.dateLabel}>{post.date_label}</div>
          <div className={styles.chips}>
            <span className={styles.typeChip} style={{ background: post.type_bg, color: post.type_color }}>
              {post.type_label}
            </span>
            <span className={styles.timeChip}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/>
              </svg>
              {post.time_label}
            </span>
            {post.special && <span className={styles.splChip}>{post.special}</span>}
          </div>
        </div>

        {/* Done banner */}
        {isDone && (
          <div className={styles.doneBanner}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--green)">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
            </svg>
            <div>
              <div className={styles.doneTxt}>Task completed</div>
              {post.completed_at && (
                <div className={styles.doneTime}>on {fmtDateTime(post.completed_at)}</div>
              )}
            </div>
          </div>
        )}

        {/* Body — all fields, full text */}
        <div className={styles.body}>
          <h2 className={styles.topicTitle}>{post.topic}</h2>

          <div className={styles.fieldsGrid}>
            <div className={styles.field}>
              <div className={styles.fieldLabel}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>POST TYPE
              </div>
              <div className={styles.fieldVal} style={{ color: post.type_color, fontWeight: 500 }}>
                {post.type_label}
              </div>
            </div>

            <div className={styles.field}>
              <div className={styles.fieldLabel}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/>
                </svg>SCHEDULE
              </div>
              <div className={styles.fieldVal}>{post.date_label} at {post.time_label}</div>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <div className={styles.fieldLabel}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
                </svg>KEY MESSAGE
              </div>
              <div className={styles.fieldCard}>{post.key_msg || '—'}</div>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <div className={styles.fieldLabel}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.12-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z"/>
                </svg>CALL TO ACTION
              </div>
              <div className={styles.ctaBlock}>"{post.cta || '—'}"</div>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <div className={styles.fieldLabel}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 10V8h-4V4h-2v4h-4V4H8v4H4v2h2l2 10h12l2-10h2zm-4 8H8l-1.5-8h11L14 18z"/>
                </svg>HASHTAGS
              </div>
              <div className={styles.hashWrap}>
                {hashTags.length > 0
                  ? hashTags.map(h => <span key={h} className={styles.hashTag}>{h}</span>)
                  : <span className={styles.fieldVal}>{post.hashtags || '—'}</span>}
              </div>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <div className={styles.fieldLabel}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                </svg>VISUAL DIRECTION
              </div>
              <div className={styles.visualBlock}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--on3)" style={{flexShrink:0}}>
                  <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                </svg>
                {post.visual || '—'}
              </div>
            </div>

            {post.special && (
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <div className={styles.fieldLabel}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
                  </svg>SPECIAL ACTION
                </div>
                <div className={styles.actionBlock}>{post.special}</div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <button className="btn-icon" onClick={() => idx > 0 && onNav(allPosts[idx-1].id)} disabled={idx <= 0} title="Previous post">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6z"/>
            </svg>
          </button>
          <span className={styles.navInfo}>{idx + 1} / {allPosts.length}</span>
          <button className="btn-icon" onClick={() => idx < allPosts.length-1 && onNav(allPosts[idx+1].id)} disabled={idx >= allPosts.length-1} title="Next post">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"/>
            </svg>
          </button>
          <button
            className={`btn ${isDone ? 'btn-outline' : 'btn-success'} ${styles.markBtn}`}
            onClick={() => onToggle(post.id)}
            disabled={completing.has(post.id)}
          >
            {completing.has(post.id) ? (
              <><span className="spinner sm" /> Processing…</>
            ) : isDone ? (
              <><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Completed — Undo</>
            ) : (
              <><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Mark as Done</>
            )}
          </button>
        </div>

        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
