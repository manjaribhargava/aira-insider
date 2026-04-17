import Modal from './Modal'
import { JEWEL_HEX, JEWEL_GLOW, RARITY_COLORS } from '../../data/mockData'

export default function BadgeModal({ badge, unlocked, onClose }) {
  if (!badge) return null
  const hex = JEWEL_HEX[badge.color] || '#888'
  const glow = JEWEL_GLOW[badge.color] || 'transparent'
  const rarityColor = RARITY_COLORS[badge.rarity]

  return (
    <Modal isOpen title={badge.name} accentColor={hex} onClose={onClose} maxWidth={420}>
      {/* Icon */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, marginBottom: 24 }}>
        <div
          style={{
            width: 88, height: 88, borderRadius: 22,
            background: unlocked ? `${hex}20` : 'rgba(255,255,255,0.04)',
            border: `2px solid ${unlocked ? hex : 'rgba(255,255,255,0.1)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 42,
            boxShadow: unlocked ? `0 0 40px ${glow}` : 'none',
            filter: unlocked ? 'none' : 'grayscale(1) opacity(0.4)',
          }}
        >
          {badge.icon}
        </div>
        <div
          style={{
            padding: '4px 14px', borderRadius: 999,
            background: `${rarityColor}20`, border: `1px solid ${rarityColor}50`,
            color: rarityColor, fontSize: 12, fontWeight: 700,
            letterSpacing: '0.08em', textTransform: 'uppercase',
          }}
        >
          {badge.rarity}
        </div>
      </div>

      {/* Details */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.65, textAlign: 'center' }}>
          {badge.description}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 8 }}>
          <InfoTile label="Category" value={badge.category} color={hex} />
          <InfoTile label="XP Reward" value={`+${badge.xpValue} XP`} color="var(--topaz)" />
          <InfoTile
            label="Status"
            value={unlocked ? 'Unlocked ✓' : 'Locked'}
            color={unlocked ? 'var(--emerald)' : 'var(--text-muted)'}
          />
          <InfoTile label="Rarity" value={badge.rarity} color={rarityColor} />
        </div>

        {!unlocked && (
          <div style={{
            marginTop: 8, padding: '12px 16px', borderRadius: 10,
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
            fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.5,
          }}>
            🔒 <span style={{ color: 'var(--text-secondary)' }}>Keep completing missions to unlock this badge.</span>
          </div>
        )}
      </div>
    </Modal>
  )
}

function InfoTile({ label, value, color }) {
  return (
    <div style={{
      padding: '12px 14px', borderRadius: 10,
      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
    }}>
      <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 5 }}>
        {label}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color, fontFamily: 'Orbitron, monospace' }}>
        {value}
      </div>
    </div>
  )
}
