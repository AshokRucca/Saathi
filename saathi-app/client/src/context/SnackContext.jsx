// src/context/SnackContext.jsx
import React, { createContext, useContext, useState, useCallback, useRef } from 'react'

const SnackContext = createContext(null)

export function SnackProvider({ children }) {
  const [msg,     setMsg]     = useState('')
  const [visible, setVisible] = useState(false)
  const timerRef = useRef(null)

  const showSnack = useCallback((message, duration = 2800) => {
    setMsg(message)
    setVisible(true)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setVisible(false), duration)
  }, [])

  return (
    <SnackContext.Provider value={{ showSnack }}>
      {children}
      <div className={`snackbar${visible ? ' show' : ''}`}>{msg}</div>
    </SnackContext.Provider>
  )
}

export const useSnack = () => useContext(SnackContext)
