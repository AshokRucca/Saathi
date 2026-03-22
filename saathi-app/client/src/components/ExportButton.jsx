// src/components/ExportButton.jsx
// Handles both Excel (.xlsx) and PDF export.
// Fetches structured data from /api/export/data and uses SheetJS + jsPDF.
import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../utils/api'
import { fmtDateTime, parseDate } from '../utils/date'

// Helper: safe date format for export cells
function safeFmt(str) {
  if (!str) return ''
  const d = parseDate(str)
  if (!d) return str
  return d.toLocaleString('en-IN', {
    day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'
  })
}
import styles from './ExportButton.module.css'

export default function ExportButton() {
  const [open,    setOpen]    = useState(false)
  const [loading, setLoading] = useState(null) // 'excel' | 'pdf' | null
  const menuRef = useRef(null)

  useEffect(() => {
    const handler = e => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  async function fetchExportData() {
    const { data } = await api.get('/export/data')
    return data
  }

  // ── EXCEL ──────────────────────────────────────────────────────────────
  async function exportExcel() {
    setLoading('excel')
    setOpen(false)
    try {
      const XLSX = await loadXLSX()
      const { user, weeks, summary } = await fetchExportData()

      const wb = XLSX.utils.book_new()
      const allPosts = weeks.flatMap(w => w.posts)
      const donePosts = allPosts.filter(p => p.completed)

      // ── Sheet 1: Summary ────────────────────────────────────────────
      const sumRows = [
        ['SAATHI CALENDAR — EXPORT REPORT'],
        ['Generated', new Date().toLocaleString('en-IN')],
        ['User', user.name, user.email],
        ['Session', user.session_count],
        [''],
        ['OVERALL STATS'],
        ['Total Posts', 'Completed', 'Pending', 'Completion %'],
        [summary.total, summary.completed, summary.pending, summary.pct + '%'],
        [''],
        ['WEEKLY BREAKDOWN'],
        ['Week', 'Period', 'Total Posts', 'Completed', 'Pending', 'Progress'],
      ]
      weeks.forEach(w => {
        const dn = w.posts.filter(p => p.completed).length
        sumRows.push([
          w.label, w.range_text, w.posts.length, dn,
          w.posts.length - dn,
          Math.round(dn / w.posts.length * 100) + '%'
        ])
      })
      const wsSummary = XLSX.utils.aoa_to_sheet(sumRows)
      wsSummary['!cols'] = [
        { wch: 20 }, { wch: 22 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }
      ]
      wsSummary['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }]
      XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary')

      // ── Sheet 2: All Tasks ──────────────────────────────────────────
      const allHdr = [
        'Week', 'Week Period', 'Date', 'Day', 'Post Time', 'Status',
        'Post Type', 'Topic / Title', 'Key Message',
        'Call to Action', 'Hashtags', 'Visual Direction',
        'Special Notes', 'Completed At'
      ]
      const allRows = [allHdr]
      weeks.forEach(w => {
        w.posts.forEach(p => {
          allRows.push([
            w.label, w.range_text,
            p.date_label, p.day, p.time_label,
            p.completed ? '✅ Done' : '⏳ Pending',
            p.type_label, p.topic, p.key_msg || '',
            p.cta || '',
            (p.hashtags || '').split(' ').filter(h => h.startsWith('#')).join(', '),
            p.visual || '', p.special || '',
            p.completed_at
              ? safeFmt(p.completed_at)
              : ''
          ])
        })
      })
      const wsAll = XLSX.utils.aoa_to_sheet(allRows)
      wsAll['!cols'] = [
        { wch: 10 }, { wch: 18 }, { wch: 24 }, { wch: 6 }, { wch: 14 },
        { wch: 14 }, { wch: 28 }, { wch: 55 }, { wch: 42 },
        { wch: 58 }, { wch: 65 }, { wch: 40 }, { wch: 30 }, { wch: 22 }
      ]
      XLSX.utils.book_append_sheet(wb, wsAll, 'All Tasks')

      // ── Sheet 3: Completed Tasks only ───────────────────────────────
      if (donePosts.length > 0) {
        const dHdr = [
          '#', 'Week', 'Week Period', 'Date', 'Day', 'Post Time',
          'Post Type', 'Topic / Title', 'Key Message',
          'Call to Action', 'Hashtags', 'Visual Direction',
          'Special Notes', 'Completed At'
        ]
        const dRows = [dHdr]
        donePosts.forEach((p, i) => {
          const w = weeks.find(w => w.id === p.week_id) || { label: '', range_text: '' }
          dRows.push([
            i + 1, w.label, w.range_text,
            p.date_label, p.day, p.time_label,
            p.type_label, p.topic, p.key_msg || '',
            p.cta || '',
            (p.hashtags || '').split(' ').filter(h => h.startsWith('#')).join(', '),
            p.visual || '', p.special || '',
            p.completed_at
              ? safeFmt(p.completed_at)
              : ''
          ])
        })
        const wsDone = XLSX.utils.aoa_to_sheet(dRows)
        wsDone['!cols'] = [
          { wch: 4 }, { wch: 10 }, { wch: 18 }, { wch: 24 }, { wch: 6 }, { wch: 14 },
          { wch: 28 }, { wch: 55 }, { wch: 42 },
          { wch: 58 }, { wch: 65 }, { wch: 40 }, { wch: 30 }, { wch: 22 }
        ]
        XLSX.utils.book_append_sheet(wb, wsDone, 'Completed Tasks')
      }

      // ── Sheets 4+: One per week ─────────────────────────────────────
      weeks.forEach(w => {
        const wHdr = [
          'Date', 'Day', 'Time', 'Status',
          'Post Type', 'Topic / Title', 'Key Message',
          'Call to Action', 'Hashtags', 'Visual Direction',
          'Special Notes', 'Completed At'
        ]
        const wRows = [[w.label + ' — ' + w.range_text], [], wHdr]
        w.posts.forEach(p => {
          wRows.push([
            p.date_label, p.day, p.time_label,
            p.completed ? '✅ Done' : '⏳ Pending',
            p.type_label, p.topic, p.key_msg || '',
            p.cta || '',
            (p.hashtags || '').split(' ').filter(h => h.startsWith('#')).join(', '),
            p.visual || '', p.special || '',
            p.completed_at
              ? safeFmt(p.completed_at)
              : ''
          ])
        })
        const wsW = XLSX.utils.aoa_to_sheet(wRows)
        wsW['!cols'] = [
          { wch: 24 }, { wch: 6 }, { wch: 14 }, { wch: 14 },
          { wch: 28 }, { wch: 52 }, { wch: 40 }, { wch: 56 },
          { wch: 62 }, { wch: 38 }, { wch: 30 }, { wch: 22 }
        ]
        wsW['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 11 } }]
        XLSX.utils.book_append_sheet(wb, wsW, w.label)
      })

      const date = new Date().toLocaleDateString('en-IN').replace(/\//g, '-')
      XLSX.writeFile(wb, `Saathi_Calendar_${date}.xlsx`)
    } catch (err) {
      console.error('Excel export failed', err)
      alert('Export failed. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  // ── PDF ────────────────────────────────────────────────────────────────
  async function exportPDF() {
    setLoading('pdf')
    setOpen(false)
    try {
      const jsPDF = await loadJsPDF()
      const { user, weeks, summary } = await fetchExportData()
      const allPosts  = weeks.flatMap(w => w.posts)
      const donePosts = allPosts.filter(p => p.completed)
      const pendPosts = allPosts.filter(p => !p.completed)

      const doc = new jsPDF({ unit: 'mm', format: 'a4' })
      const W = 210, M = 16, cw = W - M * 2
      let y = 18

      const np = (n = 12) => { if (y + n > 278) { doc.addPage(); y = 16 } }
      const h2r = h => {
        try { return [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)] }
        catch { return [26, 115, 232] }
      }

      // ── Cover header ─────────────────────────────────────────────────
      doc.setFillColor(26, 115, 232)
      doc.rect(0, 0, 210, 32, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(18)
      doc.text('Saathi Calendar — Content Report', M, 14)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.text(`Generated: ${new Date().toLocaleString('en-IN')}  ·  User: ${user.name} (${user.email})`, M, 21)
      doc.text(`Session #${user.session_count}  ·  ${summary.total} total posts`, M, 27)
      y = 42

      // ── Stat boxes ──────────────────────────────────────────────────
      const bs = (cw - 9) / 4
      ;[
        ['Total',    String(summary.total),     '#4285f4'],
        ['Done',     String(summary.completed),  '#188038'],
        ['Pending',  String(summary.pending),    '#d93025'],
        ['Progress', summary.pct + '%',          '#f29900'],
      ].forEach(([lbl, val, hex], i) => {
        const bx = M + i * (bs + 3)
        const [r,g,b] = h2r(hex)
        doc.setFillColor(r, g, b)
        doc.setGState(new doc.GState({ opacity: 0.1 }))
        doc.roundedRect(bx, y, bs, 22, 2, 2, 'F')
        doc.setGState(new doc.GState({ opacity: 1 }))
        doc.setDrawColor(r, g, b)
        doc.roundedRect(bx, y, bs, 22, 2, 2, 'S')
        doc.setTextColor(r, g, b)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(20)
        doc.text(val, bx + bs / 2, y + 14, { align: 'center' })
        doc.setFontSize(7.5)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(95, 99, 104)
        doc.text(lbl, bx + bs / 2, y + 19, { align: 'center' })
      })
      y += 30

      // ── Progress bar ─────────────────────────────────────────────────
      doc.setFillColor(228, 232, 240)
      doc.roundedRect(M, y, cw, 5, 2, 2, 'F')
      doc.setFillColor(26, 115, 232)
      doc.roundedRect(M, y, cw * (summary.pct / 100), 5, 2, 2, 'F')
      doc.setTextColor(95, 99, 104)
      doc.setFontSize(8)
      doc.setFont('helvetica', 'normal')
      doc.text(`Progress: ${summary.completed} / ${summary.total} tasks (${summary.pct}%)`, M, y + 10)
      y += 18

      // ── Weekly breakdown ─────────────────────────────────────────────
      doc.setFillColor(241, 243, 244)
      doc.rect(M, y - 3, cw, 9, 'F')
      doc.setTextColor(32, 33, 36)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.text('Weekly Breakdown', M + 3, y + 3)
      y += 13

      weeks.forEach(w => {
        const dn  = w.posts.filter(p => p.completed).length
        const wp  = Math.round(dn / w.posts.length * 100) || 0
        np(9)
        const [r,g,b] = h2r(w.color)
        doc.setTextColor(r, g, b)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(8)
        doc.text(w.label, M, y)
        doc.setTextColor(95, 99, 104)
        doc.setFont('helvetica', 'normal')
        doc.text(w.range_text, M + 20, y)
        doc.text(`${dn}/${w.posts.length} (${wp}%)`, W - M, y, { align: 'right' })
        doc.setFillColor(228, 232, 240)
        doc.rect(M + 65, y - 3.5, cw - 69, 4, 'F')
        doc.setFillColor(r, g, b)
        doc.rect(M + 65, y - 3.5, (cw - 69) * (wp / 100), 4, 'F')
        y += 9
      })
      y += 6

      // ── Completed posts ──────────────────────────────────────────────
      np(14)
      doc.setFillColor(24, 128, 56)
      doc.rect(M, y - 3, cw, 9, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.text(`Completed Posts (${donePosts.length})`, M + 3, y + 3)
      y += 13

      if (!donePosts.length) {
        doc.setTextColor(150, 160, 180)
        doc.setFont('helvetica', 'italic')
        doc.setFontSize(9)
        doc.text('No posts completed yet.', M, y)
        y += 10
      } else {
        donePosts.forEach(p => {
          np(24)
          const w = weeks.find(w => w.id === p.week_id)
          doc.setFillColor(230, 244, 234)
          doc.roundedRect(M, y - 3, cw, 20, 2, 2, 'F')
          doc.setDrawColor(195, 223, 200)
          doc.roundedRect(M, y - 3, cw, 20, 2, 2, 'S')
          doc.setFillColor(24, 128, 56)
          doc.rect(M, y - 3, 3, 20, 'F')
          doc.setTextColor(66, 133, 244)
          doc.setFontSize(7.5)
          doc.setFont('helvetica', 'bold')
          doc.text(p.date_label, M + 5, y + 2)
          doc.setTextColor(32, 33, 36)
          doc.setFontSize(9)
          doc.setFont('helvetica', 'bold')
          const title = doc.splitTextToSize(p.topic, cw - 30)[0]
          doc.text(title, M + 5, y + 8)
          doc.setTextColor(24, 128, 56)
          doc.setFontSize(7)
          doc.setFont('helvetica', 'normal')
          const ts = p.completed_at
            ? safeFmt(p.completed_at)
            : ''
          doc.text('Completed: ' + ts, M + 5, y + 14)
          doc.setFillColor(24, 128, 56)
          doc.circle(W - M - 6, y + 8, 4, 'F')
          doc.setTextColor(255, 255, 255)
          doc.setFontSize(8)
          doc.setFont('helvetica', 'bold')
          doc.text('✓', W - M - 8, y + 11)
          y += 26
        })
      }
      y += 6

      // ── Pending posts ────────────────────────────────────────────────
      np(14)
      doc.setFillColor(217, 48, 37)
      doc.rect(M, y - 3, cw, 9, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.text(`Pending Posts (${pendPosts.length})`, M + 3, y + 3)
      y += 13

      if (!pendPosts.length) {
        doc.setTextColor(24, 128, 56)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(9)
        doc.text('All tasks complete! 🎉', M, y)
        y += 10
      } else {
        pendPosts.forEach(p => {
          np(22)
          doc.setFillColor(252, 232, 230)
          doc.roundedRect(M, y - 3, cw, 18, 2, 2, 'F')
          doc.setDrawColor(245, 198, 195)
          doc.roundedRect(M, y - 3, cw, 18, 2, 2, 'S')
          doc.setFillColor(217, 48, 37)
          doc.rect(M, y - 3, 3, 18, 'F')
          doc.setTextColor(66, 133, 244)
          doc.setFontSize(7.5)
          doc.setFont('helvetica', 'bold')
          doc.text(p.date_label, M + 5, y + 2)
          doc.setTextColor(32, 33, 36)
          doc.setFontSize(9)
          doc.setFont('helvetica', 'bold')
          doc.text(doc.splitTextToSize(p.topic, cw - 30)[0], M + 5, y + 8)
          doc.setTextColor(150, 160, 180)
          doc.setFontSize(7)
          doc.setFont('helvetica', 'normal')
          doc.text('Scheduled: ' + p.time_label, M + 5, y + 13)
          y += 22
        })
      }

      // ── Full detail page ─────────────────────────────────────────────
      doc.addPage()
      y = 18
      doc.setFillColor(32, 33, 36)
      doc.rect(0, 0, 210, 18, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(12)
      doc.text('Full Post Details', M, 12)
      y = 26

      weeks.forEach(w => {
        np(16)
        const [r,g,b] = h2r(w.color)
        doc.setFillColor(r, g, b)
        doc.roundedRect(M, y - 3, cw, 12, 2, 2, 'F')
        doc.setTextColor(255, 255, 255)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(10)
        doc.text(`${w.label}  —  ${w.range_text}`, M + 4, y + 5)
        y += 16

        w.posts.forEach(p => {
          np(44)
          const isDone = p.completed
          isDone ? doc.setFillColor(236, 252, 240) : doc.setFillColor(249, 251, 255)
          doc.roundedRect(M, y - 3, cw, 40, 3, 3, 'F')
          isDone ? doc.setDrawColor(195, 223, 200) : doc.setDrawColor(228, 232, 240)
          doc.roundedRect(M, y - 3, cw, 40, 3, 3, 'S')
          doc.setFillColor(r, g, b)
          doc.rect(M, y - 3, 3, 40, 'F')

          // Status badge
          if (isDone) {
            doc.setFillColor(24, 128, 56)
            doc.roundedRect(W - M - 22, y - 1, 20, 6, 2, 2, 'F')
            doc.setTextColor(255, 255, 255)
            doc.setFontSize(7)
            doc.setFont('helvetica', 'bold')
            doc.text('DONE', W - M - 12, y + 4, { align: 'center' })
          } else {
            doc.setFillColor(217, 48, 37)
            doc.roundedRect(W - M - 26, y - 1, 24, 6, 2, 2, 'F')
            doc.setTextColor(255, 255, 255)
            doc.setFontSize(7)
            doc.setFont('helvetica', 'bold')
            doc.text('PENDING', W - M - 14, y + 4, { align: 'center' })
          }

          doc.setTextColor(66, 133, 244)
          doc.setFontSize(7.5)
          doc.setFont('helvetica', 'bold')
          doc.text(`${p.date_label}  ·  ${p.time_label}`, M + 6, y + 3)

          doc.setTextColor(32, 33, 36)
          doc.setFontSize(9)
          doc.setFont('helvetica', 'bold')
          doc.text(doc.splitTextToSize(p.topic, cw - 30)[0], M + 6, y + 9)

          const fields = [
            ['Type',    p.type_label || '—'],
            ['Message', (p.key_msg   || '—').slice(0, 75)],
            ['CTA',     (p.cta       || '—').slice(0, 72)],
          ]
          fields.forEach(([k, v], ri) => {
            doc.setTextColor(120, 130, 155)
            doc.setFontSize(7)
            doc.setFont('helvetica', 'bold')
            doc.text(k + ':', M + 6, y + 18 + ri * 6)
            doc.setTextColor(60, 70, 90)
            doc.setFont('helvetica', 'normal')
            doc.text(String(v), M + 22, y + 18 + ri * 6)
          })

          if (isDone && p.completed_at) {
            const ts = safeFmt(p.completed_at)
            doc.setTextColor(24, 128, 56)
            doc.setFontSize(7)
            doc.setFont('helvetica', 'italic')
            doc.text('Completed: ' + ts, M + 6, y + 37)
          }
          y += 46
        })
        y += 6
      })

      // ── Page footers ─────────────────────────────────────────────────
      const totalPages = doc.getNumberOfPages()
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i)
        doc.setFillColor(248, 249, 250)
        doc.rect(0, 286, 210, 11, 'F')
        doc.setTextColor(150, 160, 180)
        doc.setFontSize(7.5)
        doc.setFont('helvetica', 'normal')
        doc.text(`Saathi Calendar  ·  ${user.name}  ·  ${new Date().toLocaleDateString('en-IN')}`, M, 292)
        doc.text(`Page ${i} / ${totalPages}`, W - M, 292, { align: 'right' })
      }

      const date = new Date().toLocaleDateString('en-IN').replace(/\//g, '-')
      doc.save(`Saathi_Report_${date}.pdf`)
    } catch (err) {
      console.error('PDF export failed', err)
      alert('PDF export failed. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  // ── Library loaders (CDN) ──────────────────────────────────────────────
  function loadXLSX() {
    if (window.XLSX) return Promise.resolve(window.XLSX)
    return new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
      s.onload  = () => resolve(window.XLSX)
      s.onerror = reject
      document.head.appendChild(s)
    })
  }

  function loadJsPDF() {
    if (window.jspdf?.jsPDF) return Promise.resolve(window.jspdf.jsPDF)
    return new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
      s.onload  = () => resolve(window.jspdf.jsPDF)
      s.onerror = reject
      document.head.appendChild(s)
    })
  }

  return (
    <div className={styles.wrap} ref={menuRef}>
      <button
        className={`btn btn-sm ${styles.trigger}`}
        onClick={() => setOpen(v => !v)}
        disabled={!!loading}
      >
        {loading ? (
          <><span className="spinner sm" /> Exporting…</>
        ) : (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
            </svg>
            Export
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{marginLeft:2}}>
              <path d="M7 10l5 5 5-5z"/>
            </svg>
          </>
        )}
      </button>

      <AnimatePresence>
      {open && (
        <motion.div
          className={styles.menu}
          initial={{ opacity: 0, y: -8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        >
          <div className={styles.menuTitle}>Export report</div>
          <button className={styles.menuItem} onClick={exportExcel}>
            <div className={styles.menuIcon} style={{ background: 'rgba(24,128,56,.1)', color: '#188038' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>
              </svg>
            </div>
            <div>
              <div className={styles.menuItemTitle}>Excel spreadsheet</div>
              <div className={styles.menuItemSub}>5 sheets: Summary, All Tasks, Completed, + per week</div>
            </div>
          </button>
          <button className={styles.menuItem} onClick={exportPDF}>
            <div className={styles.menuIcon} style={{ background: 'rgba(217,48,37,.1)', color: '#d93025' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3H19v1h1.5V11H19v2h-1.5V7h3v1.5zM9 9.5h1v-1H9v1zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm10 5.5h1v-3h-1v3z"/>
              </svg>
            </div>
            <div>
              <div className={styles.menuItemTitle}>PDF report</div>
              <div className={styles.menuItemSub}>Full A4 report with stats, task list &amp; details</div>
            </div>
          </button>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  )
}
