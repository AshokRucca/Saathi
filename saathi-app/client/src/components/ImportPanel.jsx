// src/components/ImportPanel.jsx
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './ImportPanel.module.css'

const panelVariants = {
  hidden: { opacity: 0, y: -20, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 320, damping: 24 } },
  exit: { opacity: 0, y: -10, scale: 0.98, transition: { duration: 0.2 } }
}

const WC = ['#4285f4', '#ea4335', '#34a853', '#fbbc04']

export default function ImportPanel({ onImport, onClose }) {
  const [text,    setText]    = useState('')
  const [parsed,  setParsed]  = useState(null)
  const [loading, setLoading] = useState(false)

  function parseContent() {
    if (!text.trim()) return
    const result = []
    const lines = text.split('\n').map(l => l.trim())
    let curW = null, curP = null, wIdx = 0, pidCtr = 0

    const DAYS = { monday:'Mon', tuesday:'Tue', wednesday:'Wed', thursday:'Thu', friday:'Fri', saturday:'Sat', sunday:'Sun' }
    const FP = {
      type:    /^post\s*type\s*[:\-]/i,
      topic:   /^topic\s*[:\-]/i,
      msg:     /^key\s*message\s*[:\-]/i,
      cta:     /^cta\s*[:\-]|^call\s*to\s*action\s*[:\-]/i,
      hash:    /^hashtags?\s*[:\-]/i,
      visual:  /^visual\s*[:\-]/i,
      time:    /^best\s*time\s*[:\-]/i,
      special: /^note\s*[:\-]|^special\s*[:\-]/i,
    }
    const exv = (l, p) => l.replace(p, '').replace(/^[\s:\-"']+|[\s"']+$/g, '')

    lines.forEach(line => {
      if (!line) return
      if (/week\s*(\d+)/i.test(line)) {
        const wn = line.match(/week\s*(\d+)/i)[1]
        const rm = line.match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[^,\n\d]*/i)
        curW = { label: `Week ${wn}`, range: rm ? rm[0].trim() : '', color: WC[wIdx % 4], posts: [] }
        result.push(curW); wIdx++; curP = null; return
      }
      if (/^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)[,\s]/i.test(line)) {
        const dk = line.match(/^(\w+)/)[1].toLowerCase()
        const ds = DAYS[dk] || line.slice(0, 3)
        if (!curW) { curW = { label: `Week ${wIdx+1}`, range: '', color: WC[wIdx % 4], posts: [] }; result.push(curW); wIdx++ }
        curP = {
          id: `imp_${Date.now()}_${++pidCtr}`,
          date: line.replace(/,\s*$/, ''), day: ds.charAt(0).toUpperCase() + ds.slice(1),
          time: 'TBD', topic: '', type: 'General',
          tc: curW.color, tb: curW.color + '22',
          msg: '', cta: '', hash: '', visual: '', special: null
        }
        curW.posts.push(curP); return
      }
      if (!curP) return
      if (FP.type.test(line))    { curP.type    = exv(line, FP.type);    return }
      if (FP.topic.test(line))   { curP.topic   = exv(line, FP.topic);   return }
      if (FP.msg.test(line))     { curP.msg     = exv(line, FP.msg);     return }
      if (FP.cta.test(line))     { curP.cta     = exv(line, FP.cta);     return }
      if (FP.hash.test(line)) {
        let h = exv(line, FP.hash)
        if (!h.includes('#')) h = h.split(/[\s,]+/).filter(Boolean).map(w => '#' + w).join(' ')
        curP.hash = h; return
      }
      if (FP.visual.test(line))  { curP.visual  = exv(line, FP.visual);  return }
      if (FP.time.test(line))    { curP.time    = exv(line, FP.time);    return }
      if (FP.special.test(line)) { curP.special = exv(line, FP.special); return }
      if (!curP.topic && line.length > 8) curP.topic = line
    })

    const valid = result.map(w => ({ ...w, posts: w.posts.filter(p => p.topic) })).filter(w => w.posts.length)
    if (!valid.length) { alert('No structured content found. Check the format.'); return }
    setParsed(valid)
  }

  async function confirm() {
    if (!parsed) return
    setLoading(true)
    try { await onImport(parsed) }
    finally { setLoading(false) }
  }

  const totalPosts = parsed?.flatMap(w => w.posts).length || 0

  return (
    <motion.div
      className={styles.panel}
      variants={panelVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <div className={styles.header}>
        <div className={styles.icon}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
          </svg>
        </div>
        <div>
          <div className={styles.title}>Import content plan</div>
          <div className={styles.sub}>Paste text with WEEK N, day names, Post Type, Topic, Key Message, CTA, Hashtags, Best Time</div>
        </div>
        <button className="btn-icon" onClick={onClose} style={{marginLeft:'auto'}}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>

      <textarea
        className={styles.textarea}
        value={text}
        onChange={e => { setText(e.target.value); setParsed(null) }}
        placeholder={`WEEK 9: March 3-7, 2026\nMonday, March 3\nPost Type: Expert Interview\nTopic: AI in Healthcare\nKey Message: Third-party credibility\nCTA: Share your view\nHashtags: #Healthcare #AI\nBest Time: 9:00 AM IST\n\nWednesday, March 5\nPost Type: Product Carousel\n...`}
      />

      <div className={styles.actions}>
        <button className="btn btn-primary btn-sm" onClick={parseContent} disabled={!text.trim()}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/>
          </svg>
          Parse &amp; Preview
        </button>
        <button className="btn btn-outline btn-sm" onClick={() => { setText(''); setParsed(null) }}>
          Clear
        </button>
        <span className={styles.hint}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="var(--on3)">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
          </svg>
          WEEK N, day names, Post Type, Topic, Key Message, CTA, Hashtags, Best Time
        </span>
      </div>

      {/* Preview */}
      <AnimatePresence>
      {parsed && (
        <motion.div
          className={styles.preview}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className={styles.previewTitle}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="var(--green)">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
            </svg>
            Preview — {totalPosts} posts across {parsed.length} week{parsed.length !== 1 ? 's' : ''}
          </div>
          {parsed.map((w, wi) => (
            <div key={wi} className={styles.previewWeek} style={{ borderColor: w.color, background: w.color + '0a' }}>
              <div className={styles.previewWeekTitle} style={{ color: w.color }}>
                {w.label} {w.range ? `· ${w.range}` : ''}
                <span style={{ fontWeight: 400, color: 'var(--on3)' }}> ({w.posts.length} posts)</span>
              </div>
              {w.posts.map((p, pi) => (
                <div key={pi} className={styles.previewPost}>
                  <span style={{ color: w.color, fontSize: 10 }}>●</span>
                  <span>
                    <strong style={{ color: 'var(--blue)', fontSize: 11 }}>{p.date}</strong>
                    {' — '}{p.topic.length > 65 ? p.topic.slice(0, 65) + '…' : p.topic}
                  </span>
                </div>
              ))}
            </div>
          ))}
          <div className={styles.previewActions}>
            <button className="btn btn-success btn-sm" onClick={confirm} disabled={loading}>
              {loading ? <><span className="spinner sm" /> Adding…</> : (
                <><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg> Add {totalPosts} posts to calendar</>
              )}
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => setParsed(null)}>Discard</button>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </motion.div>
  )
}
