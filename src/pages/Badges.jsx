import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { ALL_BADGES, RARITY_ORDER } from '../data/mockData'
import BadgeCard from '../components/ui/BadgeCard'
import BadgeModal from '../components/ui/BadgeModal'

const CATEGORIES = ['All', 'Actions', 'Streak', 'Feedback', 'Level', 'Special']

export default function Badges() {
  const { currentUser, users } = useApp()
  const liveUser = users.find(u => u.id === currentUser.id) || currentUser
  const [activeCategory, setActiveCategory] = useState('All')
  const [showLocked, setShowLocked] = useState(true)
  const [selectedBadge, setSelectedBadge] = useState(null)

  const filtered = ALL_BADGES
    .filter(b => activeCategory === 'All' || b.category === activeCategory)
    .filter(b => showLocked || liveUser.unlockedBadges.includes(b.id))
    .sort((a, b) => RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity])

  const unlockedCount = liveUser.unlockedBadges.length

  return (
    <div style={{ maxWidth: 1000, paddingBottom: 48 }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div className="page-eyebrow">Achievement Collection</div>
        <h1 className="page-heading">Badges</h1>
        <p className="page-subtitle">
          <span style={{ color: 'var(--amethyst)', fontFamily: 'Orbitron, monospace', fontWeight: 800 }}>
            {unlockedCount}
          </span>
          {' '}of{' '}
          <span style={{ fontFamily: 'Orbitron, monospace', fontWeight: 800 }}>{ALL_BADGES.length}</span>
          {' '}badges unlocked
        </p>
      </div>

      {/* Collection progress */}
      <div className="card" style={{ marginBottom: 28, padding: '18px 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-secondary)' }}>Collection Progress</span>
          <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 16, fontWeight: 800, color: 'var(--amethyst)' }}>
            {Math.round((unlockedCount / ALL_BADGES.length) * 100)}%
          </span>
        </div>
        <div className="progress-bar" style={{ height: 8 }}>
          <div
            className="progress-bar__fill"
            style={{
              width: `${(unlockedCount / ALL_BADGES.length) * 100}%`,
              background: 'linear-gradient(90deg, var(--amethyst), var(--sapphire))',
              boxShadow: '0 0 14px rgba(168,136,224,0.5)',
            }}
          />
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 28, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={activeCategory === cat ? 'btn btn-primary' : 'btn btn-ghost'}
              style={{ padding: '8px 16px', fontSize: 13 }}
            >
              {cat}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 14, color: 'var(--text-secondary)', fontWeight: 500 }}>
            <div
              onClick={() => setShowLocked(v => !v)}
              style={{
                width: 40, height: 22, borderRadius: 11,
                background: showLocked ? 'var(--amethyst)' : 'rgba(255,255,255,0.1)',
                position: 'relative', cursor: 'pointer', transition: 'background 0.2s',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  position: 'absolute', top: 3,
                  left: showLocked ? 20 : 3,
                  width: 16, height: 16, borderRadius: '50%',
                  background: '#fff', transition: 'left 0.2s',
                }}
              />
            </div>
            Show locked badges
          </label>
        </div>
      </div>

      {/* Badge grid — clicking opens modal */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 56, color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 36, marginBottom: 14 }}>🔒</div>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 15 }}>No badges in this category yet</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 14 }}>
          {filtered.map(badge => (
            <div key={badge.id} onClick={() => setSelectedBadge(badge)} style={{ cursor: 'pointer' }}>
              <BadgeCard
                badge={badge}
                unlocked={liveUser.unlockedBadges.includes(badge.id)}
              />
            </div>
          ))}
        </div>
      )}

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
