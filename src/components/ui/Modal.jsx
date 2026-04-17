import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

export default function Modal({ isOpen, onClose, title, accentColor = 'var(--amethyst)', children, maxWidth = 480 }) {
  useEffect(() => {
    if (!isOpen) return
    const handle = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handle)
    return () => document.removeEventListener('keydown', handle)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return createPortal(
    <>
      <style>{`
        @keyframes modalIn {
          from { transform: scale(0.94) translateY(12px); opacity: 0; }
          to   { transform: none; opacity: 1; }
        }
      `}</style>
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 10000,
          background: 'rgba(0,0,0,0.72)',
          backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 24,
        }}
      >
        <div
          onClick={e => e.stopPropagation()}
          style={{
            background: '#0c0718',
            border: `1px solid ${accentColor}40`,
            borderRadius: 18,
            padding: '28px 32px',
            maxWidth,
            width: '100%',
            boxShadow: `0 0 80px ${accentColor}18, 0 20px 60px rgba(0,0,0,0.7)`,
            animation: 'modalIn 0.22s cubic-bezier(0.34,1.3,0.64,1)',
            maxHeight: '90vh',
            overflowY: 'auto',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h2 style={{ fontFamily: 'Orbitron, monospace', fontSize: 17, fontWeight: 800, color: accentColor, margin: 0, letterSpacing: '0.02em' }}>
              {title}
            </h2>
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 8, cursor: 'pointer',
                color: 'var(--text-muted)', padding: '6px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'var(--text-primary)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'var(--text-muted)' }}
            >
              <X size={16} />
            </button>
          </div>
          {children}
        </div>
      </div>
    </>,
    document.body
  )
}
