import { useEffect, useState } from 'react'
import { JEWEL_HEX, JEWEL_GLOW, getLevelInfo } from '../../data/mockData'

export default function XPRing({ user, size = 220 }) {
  const [progress, setProgress] = useState(0)

  const total = user.xp.actions + user.xp.feedback + user.xp.streak
  const levelInfo = getLevelInfo(total)
  const jewel = JEWEL_HEX[user.jewel]
  const glow = JEWEL_GLOW[user.jewel]

  useEffect(() => {
    const t = setTimeout(() => setProgress(levelInfo.progress), 200)
    return () => clearTimeout(t)
  }, [levelInfo.progress])

  const strokeWidth = 11
  // Keep r small enough that stroke + glow stays inside the SVG bounds
  const r = size / 2 - strokeWidth / 2 - 10
  const cx = size / 2
  const cy = size / 2

  const C = 2 * Math.PI * r
  // 300° arc, 60° gap centred at the bottom
  const arcDeg = 300
  const trackArc = (arcDeg / 360) * C
  // Gap at bottom: arc runs from 7 o'clock → top → 5 o'clock
  // In SVG coords (0° = right, clockwise), 7 o'clock = 120°
  const rotateAngle = 120

  // dashoffset trick: offset=trackArc means 0% filled; offset=0 means 100% filled
  const fillOffset = trackArc * (1 - progress)

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size}>
        <defs>
          <filter id="xp-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Track — full 300° arc, dimmed */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${trackArc} ${C}`}
          transform={`rotate(${rotateAngle}, ${cx}, ${cy})`}
        />

        {/* Fill — animates via strokeDashoffset */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={jewel}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${trackArc} ${C}`}
          strokeDashoffset={fillOffset}
          transform={`rotate(${rotateAngle}, ${cx}, ${cy})`}
          filter="url(#xp-glow)"
          style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.34, 1.4, 0.64, 1)' }}
        />
      </svg>

      {/* Center text */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 3, pointerEvents: 'none', paddingBottom: 10,
      }}>
        <div style={{
          fontFamily: 'Orbitron, monospace',
          fontSize: size * 0.115,
          fontWeight: 900,
          color: jewel,
          textShadow: `0 0 22px ${glow}`,
          lineHeight: 1,
          letterSpacing: '-0.01em',
        }}>
          {total.toLocaleString()}
        </div>
        <div style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 12,
          fontWeight: 600,
          color: 'var(--text-muted)',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
        }}>
          XP
        </div>
        <div style={{
          fontFamily: 'Orbitron, monospace',
          fontSize: size * 0.072,
          fontWeight: 700,
          color: 'var(--text-primary)',
          marginTop: 5,
          textAlign: 'center',
          lineHeight: 1.2,
        }}>
          {levelInfo.name}
        </div>
        <div style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 12,
          fontWeight: 500,
          color: 'var(--text-muted)',
          display: 'flex', alignItems: 'center', gap: 5,
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: jewel, display: 'inline-block',
            boxShadow: `0 0 6px ${glow}`,
          }} />
          Level {levelInfo.level}
        </div>
      </div>
    </div>
  )
}
