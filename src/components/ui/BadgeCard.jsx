import { useState } from 'react'
import { JEWEL_HEX, JEWEL_GLOW, RARITY_COLORS } from '../../data/mockData'

export default function BadgeCard({ badge, unlocked }) {
  const [hovered, setHovered] = useState(false)
  const hex = JEWEL_HEX[badge.color] || '#888'
  const glow = JEWEL_GLOW[badge.color] || 'transparent'
  const rarityColor = RARITY_COLORS[badge.rarity]
  const RARITY_DOTS = { common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5 }

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative', overflow: 'hidden', borderRadius: 14,
        background: unlocked ? `linear-gradient(145deg, ${hex}18, ${hex}08)` : 'rgba(255,255,255,0.02)',
        border: `1px solid ${unlocked ? `${hex}40` : 'rgba(255,255,255,0.08)'}`,
        padding: '20px 16px',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s',
        transform: hovered && unlocked ? 'translateY(-4px) scale(1.02)' : 'none',
        boxShadow: hovered && unlocked ? `0 10px 36px ${glow}` : 'none',
        filter: unlocked ? 'none' : 'grayscale(1) opacity(0.38)',
      }}
    >
      {/* Shine sweep */}
      {unlocked && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.11) 50%, transparent 70%)',
          transform: hovered ? 'translateX(100%)' : 'translateX(-100%)',
          transition: hovered ? 'transform 0.5s ease' : 'none',
          pointerEvents: 'none',
        }} />
      )}

      {!unlocked && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
          <span style={{ fontSize: 24, opacity: 0.3 }}>🔒</span>
        </div>
      )}

      {/* Icon */}
      <div style={{
        width: 58, height: 58, borderRadius: 15,
        background: unlocked ? `${hex}1e` : 'rgba(255,255,255,0.04)',
        border: `1px solid ${unlocked ? `${hex}35` : 'transparent'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 28,
        boxShadow: unlocked ? `0 0 20px ${glow}` : 'none',
      }}>
        {badge.icon}
      </div>

      {/* Rarity pips */}
      <div style={{ display: 'flex', gap: 3 }}>
        {Array.from({ length: RARITY_DOTS[badge.rarity] || 1 }).map((_, i) => (
          <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: unlocked ? rarityColor : '#333' }} />
        ))}
      </div>

      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 11, fontWeight: 800, color: unlocked ? hex : 'var(--text-muted)', letterSpacing: '0.04em', marginBottom: 5 }}>
          {badge.name}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.45, textAlign: 'center' }}>
          {badge.description}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <span style={{ fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: rarityColor, fontWeight: 700 }}>
          {badge.rarity}
        </span>
        <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>·</span>
        <span style={{ fontSize: 11, color: 'var(--topaz)', fontFamily: 'Orbitron, monospace', fontWeight: 700 }}>
          +{badge.xpValue}
        </span>
      </div>
    </div>
  )
}
