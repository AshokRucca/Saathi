// src/utils/date.js
// SQLite stores datetimes as "2026-03-16 10:30:00"
// JavaScript's Date constructor needs "2026-03-16T10:30:00" (ISO format)
// This utility handles both SQLite and ISO formats safely.

/**
 * Parse any date string (SQLite or ISO) into a JS Date object
 */
export function parseDate(str) {
  if (!str) return null
  // Replace space separator with T to make it ISO-compatible
  const iso = String(str).replace(' ', 'T')
  const d = new Date(iso)
  return isNaN(d.getTime()) ? null : d
}

/**
 * Format a date string to a human-readable date+time
 * e.g. "16 Mar 2026, 10:30 AM"
 */
export function fmtDateTime(str) {
  const d = parseDate(str)
  if (!d) return '—'
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

/**
 * Format a date string to date only
 * e.g. "16 March 2026"
 */
export function fmtDate(str, opts) {
  const d = parseDate(str)
  if (!d) return '—'
  return d.toLocaleDateString('en-IN', opts || {
    day: 'numeric', month: 'long', year: 'numeric'
  })
}

/**
 * Format a date string to time only
 * e.g. "10:30 AM"
 */
export function fmtTime(str) {
  const d = parseDate(str)
  if (!d) return '—'
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

/**
 * Get date string YYYY-MM-DD for a date value (for heatmap comparisons)
 */
export function toDateKey(str) {
  const d = parseDate(str)
  if (!d) return ''
  return d.toISOString().split('T')[0]
}

/**
 * Check if two date strings represent the same calendar day
 */
export function isSameDay(a, b) {
  return toDateKey(a) === toDateKey(b)
}
