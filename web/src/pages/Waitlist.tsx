import Starfield from '../components/Starfield'
import { useApp } from '../context/AppContext'
import { Clock, LogOut } from 'lucide-react'

export default function Waitlist() {
  const { currentUser, signOut } = useApp()
  const isRejected = currentUser?.status === 'rejected'

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', background: '#000', padding: 24,
    }}>
      <Starfield />
      <div style={{
        position: 'relative', zIndex: 1, textAlign: 'center',
        maxWidth: 480, padding: '48px 40px',
        background: 'rgba(8,4,20,0.8)', backdropFilter: 'blur(20px)',
        borderRadius: 20,
        border: `1px solid ${isRejected ? 'rgba(196,80,112,0.3)' : 'rgba(196,146,42,0.3)'}`,
        boxShadow: `0 0 60px ${isRejected ? 'rgba(196,80,112,0.15)' : 'rgba(196,146,42,0.15)'}`,
      }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%', margin: '0 auto 20px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: isRejected ? 'rgba(196,80,112,0.15)' : 'rgba(196,146,42,0.15)',
          border: `1px solid ${isRejected ? 'rgba(196,80,112,0.4)' : 'rgba(196,146,42,0.4)'}`,
        }}>
          <Clock size={28} color={isRejected ? 'var(--ruby)' : 'var(--topaz)'} strokeWidth={2} />
        </div>

        <h1 style={{
          fontFamily: 'Orbitron, monospace', fontSize: 22, fontWeight: 800,
          color: isRejected ? 'var(--ruby)' : 'var(--topaz)',
          margin: '0 0 12px', letterSpacing: '0.03em',
        }}>
          {isRejected ? 'Application Declined' : 'Under Review'}
        </h1>

        <p style={{ color: 'var(--text-primary)', fontSize: 15, lineHeight: 1.6, margin: '0 0 12px' }}>
          {isRejected
            ? "Your application wasn't approved this time."
            : `Hi ${currentUser?.firstName || 'there'}, your application is with the admin team.`}
        </p>

        <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.6, margin: '0 0 28px' }}>
          {isRejected
            ? 'If you think this is a mistake, please reach out to the aiRA Insider program team.'
            : "You'll be automatically taken to the dashboard once an admin approves. This page checks every 30 seconds."}
        </p>

        <button
          onClick={signOut}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '10px 18px',
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
            color: 'var(--text-secondary)', borderRadius: 8,
            fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600,
            cursor: 'pointer', transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'var(--text-primary)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'var(--text-secondary)' }}
        >
          <LogOut size={14} /> Sign Out
        </button>
      </div>
    </div>
  )
}
