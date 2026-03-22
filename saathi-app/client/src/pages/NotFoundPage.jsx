// src/pages/NotFoundPage.jsx
import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div style={{
      display:'flex', flexDirection:'column', alignItems:'center',
      justifyContent:'center', height:'100vh', gap:16, padding:24,
      textAlign:'center'
    }}>
      <div style={{
        display:'grid', gridTemplateColumns:'1fr 1fr',
        gap:4, width:48, height:48, marginBottom:8
      }}>
        {['#4285f4','#ea4335','#fbbc04','#34a853'].map(c => (
          <div key={c} style={{ background:c, borderRadius:4 }} />
        ))}
      </div>
      <h1 style={{ fontFamily:"'Google Sans Display',sans-serif", fontSize:32, fontWeight:700, color:'#202124' }}>
        Page not found
      </h1>
      <p style={{ fontSize:15, color:'#5f6368', maxWidth:320, lineHeight:1.6 }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" style={{
        display:'inline-flex', alignItems:'center', gap:8,
        height:42, padding:'0 22px', borderRadius:999,
        background:'#1a73e8', color:'#fff',
        fontFamily:"'Google Sans',sans-serif", fontSize:14, fontWeight:500,
        marginTop:8, textDecoration:'none'
      }}>
        Back to calendar
      </Link>
    </div>
  )
}
