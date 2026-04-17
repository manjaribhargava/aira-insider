import { useApp } from '../../context/AppContext'
import { X, CheckCircle, AlertTriangle, Award } from 'lucide-react'

const TYPE_CONFIG = {
  success: { color: 'var(--emerald)', glow: 'rgba(45,144,96,0.4)', Icon: CheckCircle },
  warning: { color: 'var(--ruby)',    glow: 'rgba(196,80,112,0.4)', Icon: AlertTriangle },
  badge:   { color: 'var(--topaz)',   glow: 'rgba(196,146,42,0.4)',  Icon: Award },
  info:    { color: 'var(--sapphire)', glow: 'rgba(74,120,208,0.4)', Icon: CheckCircle },
}

function Toast({ notif, onDismiss }) {
  const cfg = TYPE_CONFIG[notif.type] || TYPE_CONFIG.info
  const { Icon } = cfg

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        padding: '14px 16px',
        borderRadius: 12,
        background: 'rgba(8,4,20,0.92)',
        backdropFilter: 'blur(16px)',
        border: `1px solid ${cfg.color}40`,
        boxShadow: `0 4px 24px rgba(0,0,0,0.6), 0 0 0 1px ${cfg.color}20`,
        minWidth: 280,
        maxWidth: 340,
        animation: 'slideInRight 0.3s cubic-bezier(0.34,1.56,0.64,1)',
      }}
    >
      <div
        style={{
          width: 34, height: 34, borderRadius: 8, flexShrink: 0,
          background: `${cfg.color}18`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 0 12px ${cfg.glow}`,
        }}
      >
        <Icon size={16} color={cfg.color} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 11, fontWeight: 700, color: cfg.color, letterSpacing: '0.06em', marginBottom: 2 }}>
          {notif.title}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
          {notif.message}
        </div>
      </div>
      <button
        onClick={() => onDismiss(notif.id)}
        style={{
          background: 'none', border: 'none', padding: 2, cursor: 'pointer',
          color: 'var(--text-muted)', flexShrink: 0,
        }}
      >
        <X size={14} />
      </button>
    </div>
  )
}

export default function NotificationStack() {
  const { notifications, dismissNotification } = useApp()

  return (
    <>
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(110%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
      `}</style>
      <div
        style={{
          position: 'fixed',
          top: 24,
          right: 24,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        {notifications.map(n => (
          <Toast key={n.id} notif={n} onDismiss={dismissNotification} />
        ))}
      </div>
    </>
  )
}
