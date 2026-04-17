import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { JEWEL_HEX, JEWEL_GLOW, getLevelInfo, ALL_BADGES } from '../data/mockData'
import XPRing from '../components/ui/XPRing'
import Modal from '../components/ui/Modal'
import BadgeModal from '../components/ui/BadgeModal'
import { TrendingUp, Flame, Star, ArrowRight, Zap, MessageSquare, Target } from 'lucide-react'

function StatCard({ label, value, sub, color, glow, onClick }) {
  return (
    <div
      className="stat-card"
      onClick={onClick}
      style={{ borderColor: `${color}30`, background: `${color}0a`, cursor: onClick ? 'pointer' : 'default' }}
    >
      <div className="stat-card__label" style={{ color }}>{label}</div>
      <div className="stat-card__value" style={{ color, textShadow: `0 0 24px ${glow}` }}>{value}</div>
      {sub && <div className="stat-card__sub">{sub}</div>}
    </div>
  )
}

function PillarBar({ label, sub, value, pct, color, glow, Icon, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        padding: '16px 20px',
        borderRadius: 12,
        background: `${color}08`,
        border: `1px solid ${color}20`,
        cursor: 'pointer',
        transition: 'all 0.2s',
      }}
      onMouseEnter={e => { e.currentTarget.style.background = `${color}14`; e.currentTarget.style.borderColor = `${color}40` }}
      onMouseLeave={e => { e.currentTarget.style.background = `${color}08`; e.currentTarget.style.borderColor = `${color}20` }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon size={15} color={color} />
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{label}</span>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>· {sub}</span>
        </div>
        <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 16, fontWeight: 800, color }}>{value.toLocaleString()} XP</span>
      </div>
      <div className="progress-bar">
        <div
          className="progress-bar__fill"
          style={{
            width: `${pct * 100}%`,
            background: `linear-gradient(90deg, ${color}, ${color}bb)`,
            boxShadow: `0 0 8px ${glow}`,
          }}
        />
      </div>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { currentUser, users } = useApp()
  const liveUser = users.find(u => u.id === currentUser.id) || currentUser
  const total = liveUser.xp.actions + liveUser.xp.feedback + liveUser.xp.streak
  const levelInfo = getLevelInfo(total)
  const jewel = JEWEL_HEX[liveUser.jewel]
  const glow = JEWEL_GLOW[liveUser.jewel]

  const sortedUsers = [...users].sort((a, b) => {
    const ta = a.xp.actions + a.xp.feedback + a.xp.streak
    const tb = b.xp.actions + b.xp.feedback + b.xp.streak
    return tb - ta
  })
  const rank = sortedUsers.findIndex(u => u.id === liveUser.id) + 1

  const [selectedBadge, setSelectedBadge] = useState(null)
  const unlockedBadges = ALL_BADGES.filter(b => liveUser.unlockedBadges.includes(b.id)).slice(0, 5)

  return (
    <div style={{ maxWidth: 1060, paddingBottom: 48 }}>
      {/* Header */}
      <div style={{ marginBottom: 40 }}>
        <h1 className="page-heading">
          Welcome back,{' '}
          <span style={{ color: jewel, textShadow: `0 0 28px ${glow}` }}>
            {liveUser.name.split(' ')[0]}
          </span>
        </h1>
        <p className="page-subtitle" style={{ marginTop: 6 }}>
          {liveUser.role === 'admin' ? 'Program Admin' : 'Insider Member'}
          {' '}·{' '}Level {levelInfo.level}: {levelInfo.name}
        </p>
      </div>

      {/* XP Ring + Stats */}
      <div style={{ display: 'flex', gap: 32, marginBottom: 32, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {/* Ring */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <XPRing user={liveUser} size={220} />
        </div>

        {/* Stat cards + pillar bars */}
        <div style={{ flex: 1, minWidth: 300, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            <StatCard
              label="Total XP"
              value={total.toLocaleString()}
              sub={`Rank #${rank} globally`}
              color={jewel}
              glow={glow}
              onClick={() => navigate('/leaderboard')}
            />
            <StatCard
              label="Streak"
              value={`${liveUser.streak}d`}
              sub="Consecutive days"
              color="var(--topaz)"
              glow="rgba(196,146,42,0.35)"
              onClick={() => navigate('/missions')}
            />
            <StatCard
              label="Level"
              value={levelInfo.level}
              sub={levelInfo.name}
              color="var(--sapphire)"
              glow="rgba(74,120,208,0.35)"
              onClick={() => navigate('/badges')}
            />
          </div>

          {/* Pillar progress bars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <PillarBar
              label="Actions XP" sub="Promotions & queries"
              value={liveUser.xp.actions} pct={Math.min(liveUser.xp.actions / 2000, 1)}
              color="var(--amethyst)" glow="rgba(168,136,224,0.4)" Icon={Target}
              onClick={() => navigate('/missions')}
            />
            <PillarBar
              label="Feedback XP" sub="Quality ratings from team"
              value={liveUser.xp.feedback} pct={Math.min(liveUser.xp.feedback / 1000, 1)}
              color="var(--emerald)" glow="rgba(45,144,96,0.4)" Icon={MessageSquare}
              onClick={() => navigate('/missions')}
            />
            <PillarBar
              label="Streak XP" sub="Consistency bonus"
              value={liveUser.xp.streak} pct={Math.min(liveUser.xp.streak / 800, 1)}
              color="var(--topaz)" glow="rgba(196,146,42,0.4)" Icon={Zap}
              onClick={() => navigate('/missions')}
            />
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Recent badges */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)' }}>Recent Badges</div>
            <button
              onClick={() => navigate('/badges')}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--amethyst)', fontSize: 13, fontWeight: 600,
              }}
            >
              View all <ArrowRight size={13} />
            </button>
          </div>
          {unlockedBadges.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No badges yet. Complete missions to earn your first!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {unlockedBadges.map(b => {
                const hex = JEWEL_HEX[b.color] || '#888'
                return (
                  <div
                    key={b.id}
                    onClick={() => setSelectedBadge(b)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 14,
                      padding: '12px 14px', borderRadius: 10,
                      background: `${hex}10`, border: `1px solid ${hex}25`,
                      cursor: 'pointer', transition: 'all 0.18s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = `${hex}1e`; e.currentTarget.style.borderColor = `${hex}50` }}
                    onMouseLeave={e => { e.currentTarget.style.background = `${hex}10`; e.currentTarget.style.borderColor = `${hex}25` }}
                  >
                    <span style={{ fontSize: 24, lineHeight: 1 }}>{b.icon}</span>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: hex }}>{b.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{b.description}</div>
                    </div>
                    <div style={{ marginLeft: 'auto', fontFamily: 'Orbitron, monospace', fontSize: 12, fontWeight: 700, color: 'var(--topaz)' }}>
                      +{b.xpValue}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Activity overview */}
        <div className="card">
          <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 20 }}>Activity Overview</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { icon: <TrendingUp size={18} color="var(--emerald)" />, label: 'Global Rank', value: `#${rank} of ${users.length}`, color: 'var(--emerald)', onClick: () => navigate('/leaderboard') },
              { icon: <Flame size={18} color="var(--ruby)" />,         label: 'Active Streak', value: `${liveUser.streak} days`,             color: 'var(--ruby)',    onClick: () => navigate('/missions') },
              { icon: <Star size={18} color="var(--topaz)" />,         label: 'Badges Earned', value: `${liveUser.unlockedBadges.length} / ${ALL_BADGES.length}`, color: 'var(--topaz)', onClick: () => navigate('/badges') },
            ].map(item => (
              <div
                key={item.label}
                onClick={item.onClick}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 14px', borderRadius: 10,
                  background: 'rgba(255,255,255,0.025)', cursor: 'pointer',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.025)'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {item.icon}
                  <span style={{ fontSize: 15, color: 'var(--text-secondary)', fontWeight: 500 }}>{item.label}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 15, fontWeight: 700, color: item.color }}>
                    {item.value}
                  </span>
                  <ArrowRight size={13} color="var(--text-muted)" />
                </div>
              </div>
            ))}
          </div>
          <hr className="divider" />
          <button
            onClick={() => navigate('/missions')}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '13px', borderRadius: 10, border: `1px solid ${jewel}30`,
              background: `${jewel}12`, color: jewel,
              fontSize: 14, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = `${jewel}22`; e.currentTarget.style.borderColor = `${jewel}55` }}
            onMouseLeave={e => { e.currentTarget.style.background = `${jewel}12`; e.currentTarget.style.borderColor = `${jewel}30` }}
          >
            View Active Missions <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* Badge Modal */}
      {selectedBadge && (
        <BadgeModal
          badge={selectedBadge}
          unlocked={liveUser.unlockedBadges.includes(selectedBadge.id)}
          onClose={() => setSelectedBadge(null)}
        />
      )}
    </div>
  )
}
