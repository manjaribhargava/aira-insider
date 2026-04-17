import Modal from './Modal'
import { JEWEL_HEX, JEWEL_GLOW } from '../../data/mockData'
import { Target, Zap, MessageSquare } from 'lucide-react'

const PILLAR_CONFIG = {
  actions:  { color: 'var(--amethyst)', glow: 'rgba(168,136,224,0.4)', Icon: Target, label: 'Actions' },
  feedback: { color: 'var(--emerald)',  glow: 'rgba(45,144,96,0.4)',   Icon: MessageSquare, label: 'Feedback' },
  streak:   { color: 'var(--topaz)',    glow: 'rgba(196,146,42,0.4)',   Icon: Zap, label: 'Streak' },
}

export default function MissionModal({ mission, onClose }) {
  if (!mission) return null
  const cfg = PILLAR_CONFIG[mission.pillar] || PILLAR_CONFIG.actions
  const { Icon } = cfg
  const pct = Math.min(mission.progress / mission.total, 1)
  const done = pct >= 1

  return (
    <Modal isOpen title={mission.title} accentColor={cfg.color} onClose={onClose} maxWidth={440}>
      {/* Status badge */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, alignItems: 'center' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 7,
          padding: '6px 12px', borderRadius: 8,
          background: `${cfg.color}15`, border: `1px solid ${cfg.color}35`,
          color: cfg.color, fontSize: 13, fontWeight: 600,
        }}>
          <Icon size={14} />
          {cfg.label} Pillar
        </div>
        {done && (
          <div style={{
            padding: '6px 12px', borderRadius: 8,
            background: 'rgba(45,144,96,0.15)', border: '1px solid rgba(45,144,96,0.35)',
            color: 'var(--emerald)', fontSize: 13, fontWeight: 600,
          }}>
            ✓ Complete
          </div>
        )}
        {mission.active && !done && (
          <div style={{
            padding: '6px 12px', borderRadius: 8,
            background: 'rgba(196,146,42,0.12)', border: '1px solid rgba(196,146,42,0.3)',
            color: 'var(--topaz)', fontSize: 13, fontWeight: 600,
          }}>
            Active
          </div>
        )}
      </div>

      {/* Description */}
      <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 24 }}>
        {mission.description}
      </p>

      {/* Progress */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 500 }}>Progress</span>
          <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 14, fontWeight: 700, color: cfg.color }}>
            {mission.progress} / {mission.total}
          </span>
        </div>
        <div className="progress-bar" style={{ height: 10 }}>
          <div
            className="progress-bar__fill"
            style={{
              width: `${pct * 100}%`,
              background: done ? cfg.color : `${cfg.color}cc`,
              boxShadow: `0 0 10px ${cfg.glow}`,
            }}
          />
        </div>
        <div style={{ textAlign: 'right', marginTop: 6, fontSize: 13, color: 'var(--text-muted)' }}>
          {Math.round(pct * 100)}% complete
        </div>
      </div>

      {/* XP reward + deadline */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div style={{
          padding: '14px 16px', borderRadius: 10,
          background: 'rgba(196,146,42,0.1)', border: '1px solid rgba(196,146,42,0.25)',
          textAlign: 'center',
        }}>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 26, fontWeight: 900, color: 'var(--topaz)' }}>
            +{mission.xpReward}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>XP Reward</div>
        </div>
        <div style={{
          padding: '14px 16px', borderRadius: 10,
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginTop: 4 }}>
            {mission.deadline}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Deadline</div>
        </div>
      </div>
    </Modal>
  )
}
