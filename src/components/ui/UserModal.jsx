import Modal from './Modal'
import { JEWEL_HEX, JEWEL_GLOW, getLevelInfo, ALL_BADGES } from '../../data/mockData'
import { Zap, Target, MessageSquare } from 'lucide-react'

export default function UserModal({ user, rank, onClose }) {
  if (!user) return null
  const hex = JEWEL_HEX[user.jewel]
  const glow = JEWEL_GLOW[user.jewel]
  const total = user.xp.actions + user.xp.feedback + user.xp.streak
  const levelInfo = getLevelInfo(total)
  const unlockedBadges = ALL_BADGES.filter(b => user.unlockedBadges.includes(b.id))

  const pillars = [
    { label: 'Actions XP',  value: user.xp.actions,  color: 'var(--amethyst)', pct: Math.min(user.xp.actions / 2000, 1),  Icon: Target },
    { label: 'Feedback XP', value: user.xp.feedback, color: 'var(--emerald)',  pct: Math.min(user.xp.feedback / 1000, 1), Icon: MessageSquare },
    { label: 'Streak XP',   value: user.xp.streak,   color: 'var(--topaz)',    pct: Math.min(user.xp.streak / 800, 1),    Icon: Zap },
  ]

  return (
    <Modal isOpen title="Member Profile" accentColor={hex} onClose={onClose} maxWidth={460}>
      {/* Avatar + name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 24 }}>
        <div
          style={{
            width: 64, height: 64, borderRadius: '50%', flexShrink: 0,
            background: `linear-gradient(135deg, ${hex}, ${hex}66)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Orbitron, monospace', fontWeight: 900, fontSize: 20, color: '#000',
            boxShadow: `0 0 24px ${glow}`,
          }}
        >
          {user.avatar}
        </div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2 }}>{user.name}</div>
          <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>{user.org}</div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8, alignItems: 'center' }}>
            <span style={{
              padding: '3px 10px', borderRadius: 6, fontSize: 12, fontWeight: 700,
              background: `${hex}20`, border: `1px solid ${hex}40`, color: hex,
              fontFamily: 'Orbitron, monospace', letterSpacing: '0.04em',
            }}>
              Lv.{levelInfo.level} · {levelInfo.name}
            </span>
            <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 12, color: 'var(--text-muted)' }}>
              Rank #{rank}
            </span>
          </div>
        </div>
      </div>

      {/* Total XP */}
      <div style={{
        padding: '16px 20px', borderRadius: 12,
        background: `${hex}10`, border: `1px solid ${hex}25`,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 20,
      }}>
        <span style={{ fontSize: 15, color: 'var(--text-secondary)', fontWeight: 500 }}>Total XP</span>
        <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 26, fontWeight: 900, color: hex, textShadow: `0 0 16px ${glow}` }}>
          {total.toLocaleString()}
        </span>
      </div>

      {/* Pillar breakdown */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
        {pillars.map(p => {
          const { Icon } = p
          return (
            <div key={p.label} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Icon size={13} color={p.color} />
                  <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>{p.label}</span>
                </div>
                <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 14, fontWeight: 700, color: p.color }}>
                  {p.value.toLocaleString()}
                </span>
              </div>
              <div className="progress-bar">
                <div className="progress-bar__fill" style={{ width: `${p.pct * 100}%`, background: p.color }} />
              </div>
            </div>
          )
        })}
      </div>

      {/* Streak */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <div style={{
          flex: 1, padding: '12px 14px', borderRadius: 10,
          background: 'rgba(196,146,42,0.1)', border: '1px solid rgba(196,146,42,0.25)',
          textAlign: 'center',
        }}>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 24, fontWeight: 900, color: 'var(--topaz)' }}>
            {user.streak}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Day Streak</div>
        </div>
        <div style={{
          flex: 1, padding: '12px 14px', borderRadius: 10,
          background: 'rgba(168,136,224,0.1)', border: '1px solid rgba(168,136,224,0.25)',
          textAlign: 'center',
        }}>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 24, fontWeight: 900, color: 'var(--amethyst)' }}>
            {unlockedBadges.length}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Badges Earned</div>
        </div>
      </div>

      {/* Badges */}
      {unlockedBadges.length > 0 && (
        <div>
          <div className="section-title" style={{ marginBottom: 12 }}>Badges</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {unlockedBadges.map(b => (
              <div
                key={b.id}
                title={b.name}
                style={{
                  width: 40, height: 40, borderRadius: 10, fontSize: 20,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: `${JEWEL_HEX[b.color]}18`,
                  border: `1px solid ${JEWEL_HEX[b.color]}30`,
                  cursor: 'default',
                }}
              >
                {b.icon}
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  )
}
