import { useEffect, useState } from 'react'
import { Target, Zap, MessageSquare, ChevronRight } from 'lucide-react'
import { JEWEL_HEX, JEWEL_GLOW } from '../../data/mockData'

const PILLAR_CONFIG = {
  actions:  { color: 'var(--amethyst)', glow: 'rgba(168,136,224,0.4)', Icon: Target,        label: 'Actions'  },
  feedback: { color: 'var(--emerald)',  glow: 'rgba(45,144,96,0.4)',   Icon: MessageSquare, label: 'Feedback' },
  streak:   { color: 'var(--topaz)',    glow: 'rgba(196,146,42,0.4)',  Icon: Zap,           label: 'Streak'   },
}

export default function MissionCard({ mission }) {
  const [barWidth, setBarWidth] = useState(0)
  const cfg = PILLAR_CONFIG[mission.pillar] || PILLAR_CONFIG.actions
  const { Icon } = cfg
  const pct = Math.min(mission.progress / mission.total, 1)
  const done = pct >= 1

  useEffect(() => {
    const t = setTimeout(() => setBarWidth(pct * 100), 200)
    return () => clearTimeout(t)
  }, [pct])

  return (
    <div
      className="card"
      style={{
        borderColor: done ? `${cfg.color}50` : undefined,
        background: done ? `${cfg.color}08` : undefined,
        position: 'relative', overflow: 'hidden',
        cursor: 'pointer', transition: 'all 0.2s',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = `${cfg.color}55`; e.currentTarget.style.transform = 'translateY(-2px)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = done ? `${cfg.color}50` : 'var(--border)'; e.currentTarget.style.transform = 'none' }}
    >
      {done && (
        <div style={{
          position: 'absolute', top: 12, right: 14,
          fontFamily: 'Orbitron, monospace', fontSize: 10,
          color: cfg.color, letterSpacing: '0.1em',
          background: `${cfg.color}18`, padding: '3px 9px', borderRadius: 5,
          border: `1px solid ${cfg.color}35`,
        }}>
          COMPLETE ✓
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
        <div style={{
          width: 46, height: 46, borderRadius: 12, flexShrink: 0,
          background: `${cfg.color}18`, border: `1px solid ${cfg.color}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: done ? `0 0 16px ${cfg.glow}` : 'none',
        }}>
          <Icon size={20} color={cfg.color} strokeWidth={2} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
            <div>
              <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{mission.title}</span>
              <span style={{
                marginLeft: 10, fontSize: 11, fontWeight: 600,
                color: cfg.color, background: `${cfg.color}15`,
                border: `1px solid ${cfg.color}25`, padding: '2px 7px',
                borderRadius: 4, letterSpacing: '0.05em', textTransform: 'uppercase',
              }}>
                {cfg.label}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0, marginLeft: 12 }}>
              <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 14, fontWeight: 800, color: 'var(--topaz)' }}>
                +{mission.xpReward} XP
              </span>
              <ChevronRight size={16} color="var(--text-muted)" />
            </div>
          </div>

          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.55, fontWeight: 400 }}>
            {mission.description}
          </p>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>
              {mission.progress} / {mission.total} completed
            </span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{mission.deadline}</span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-bar__fill"
              style={{
                width: `${barWidth}%`,
                background: done ? cfg.color : `linear-gradient(90deg, ${cfg.color}99, ${cfg.color}dd)`,
                boxShadow: done ? `0 0 8px ${cfg.glow}` : 'none',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
