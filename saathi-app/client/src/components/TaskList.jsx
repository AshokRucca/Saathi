// src/components/TaskList.jsx
import React, { useState } from 'react'
import { fmtDateTime } from '../utils/date'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './TaskList.module.css'

export default function TaskList({ weeks, filter, search, completing, onToggle, onOpen, activeId }) {
  const [collapsed, setCollapsed] = useState({})
  const q = search.toLowerCase().trim()

  function matchesFilter(post, weekId) {
    const isDone = post.completed
    if (filter === 'done'    && !isDone) return false
    if (filter === 'pending' && isDone)  return false
    if (filter !== 'all' && filter !== 'done' && filter !== 'pending' && weekId !== filter) return false
    if (q) {
      const txt = [post.date_label, post.topic, post.hashtags, post.type_label, post.key_msg]
        .join(' ').toLowerCase()
      if (!txt.includes(q)) return false
    }
    return true
  }

  const visibleWeeks = weeks
    .map(w => ({ ...w, visiblePosts: w.posts.filter(p => matchesFilter(p, w.id)) }))
    .filter(w => w.visiblePosts.length > 0)

  if (!visibleWeeks.length) {
    return (
      <div className={styles.empty}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="var(--outline)">
          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14H7v-2h5v2zm5-4H7v-2h10v2zm0-4H7V7h10v2z"/>
        </svg>
        <p>{q ? `No results for "${q}"` : 'No tasks match the current filter.'}</p>
      </div>
    )
  }

  return (
    <div className={styles.root}>
      {visibleWeeks.map(week => {
        const doneCount   = week.posts.filter(p => p.completed).length
        const isCollapsed = !!collapsed[week.id]
        return (
          <div key={week.id} className={styles.weekSection}>
            <button
              className={styles.weekHeader}
              onClick={() => setCollapsed(c => ({ ...c, [week.id]: !c[week.id] }))}
            >
              <div className={styles.weekStripe} style={{ background: week.color }} />
              <span className={styles.weekTitle}>{week.label}</span>
              <span className={styles.weekRange}>{week.range_text}</span>
              <span className={styles.weekCount}>{doneCount}/{week.posts.length} done</span>
              <svg
                className={`${styles.weekChev} ${isCollapsed ? styles.collapsed : ''}`}
                width="18" height="18" viewBox="0 0 24 24" fill="currentColor"
              ><path d="M7 10l5 5 5-5z"/></svg>
            </button>

            {!isCollapsed && (
              <motion.div className={styles.postList} layout>
                <AnimatePresence initial={false}>
                  {week.visiblePosts.map((post, pi) => (
                    <TaskRow
                      key={post.id}
                      post={post}
                      weekId={week.id}
                      index={pi}
                      isActive={activeId === post.id}
                      isCompleting={completing.has(post.id)}
                      onToggle={() => onToggle(post.id)}
                      onOpen={() => onOpen(post.id)}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function TaskRow({ post, weekId, index, isActive, isCompleting, onToggle, onOpen }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, height: 0, scale: 0.9, marginTop: 0 }}
      animate={{ opacity: 1, height: 'auto', scale: 1, marginTop: 4 }}
      exit={{ opacity: 0, height: 0, scale: 0.8, marginTop: 0, filter: 'blur(4px)' }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      className={[
        styles.row,
        styles[weekId.split('_').pop()], // extract w1/w2/w3/w4 from "1_w1"
        post.completed ? styles.done   : '',
        isActive       ? styles.active : '',
      ].filter(Boolean).join(' ')}
      style={{ overflow: 'hidden' }}
      onClick={onOpen}
    >
      <button
        className={`${styles.check} ${post.completed ? styles.checked : ''}`}
        onClick={e => { e.stopPropagation(); onToggle() }}
        disabled={isCompleting}
        title={post.completed ? 'Mark as pending' : 'Mark as done'}
      >
        {isCompleting ? (
          <span className="spinner sm" />
        ) : post.completed ? (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
          </svg>
        ) : null}
      </button>

      <div className={styles.body}>
        <div className={styles.dateLine}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="var(--on3)">
            <path d="M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z"/>
          </svg>
          {post.date_label}
          <span className={styles.dayChip}>{post.day}</span>
          {post.special && <span className={styles.splChip}>{post.special}</span>}
        </div>
        <div className={styles.title}>{post.topic}</div>
        <div className={styles.meta}>
          <span className={styles.typeChip} style={{ background: post.type_bg, color: post.type_color }}>
            {post.type_label}
          </span>
          <span className={styles.time}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/>
            </svg>
            {post.time_label}
          </span>
          {post.completed && post.completed_at && (
            <span className={styles.doneLabel}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
              </svg>
              {fmtDateTime(post.completed_at)}
            </span>
          )}
        </div>
      </div>

      <svg
        className={`${styles.chev} ${isActive ? styles.chevActive : ''}`}
        width="18" height="18" viewBox="0 0 24 24" fill="currentColor"
      ><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
    </motion.div>
  )
}
