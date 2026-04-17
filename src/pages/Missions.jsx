import { useState } from 'react'
import { useApp } from '../context/AppContext'
import MissionCard from '../components/ui/MissionCard'
import MissionModal from '../components/ui/MissionModal'
import { Target, Zap, MessageSquare } from 'lucide-react'

const TABS = [
  { key: 'active',    label: 'Active' },
  { key: 'available', label: 'Available' },
  { key: 'all',       label: 'All Missions' },
]

const PILLAR_INFO = {
  actions:  { label: 'Actions',  color: 'var(--amethyst)', Icon: Target },
  feedback: { label: 'Feedback', color: 'var(--emerald)',  Icon: MessageSquare },
  streak:   { label: 'Streak',   color: 'var(--topaz)',    Icon: Zap },
}

export default function Missions() {
  const { missions } = useApp()
  const [tab, setTab] = useState('active')
  const [selectedMission, setSelectedMission] = useState(null)

  const activeMissions = missions.filter(m => m.active)
  const availableMissions = missions.filter(m => !m.active)
  const displayMissions = tab === 'active' ? activeMissions : tab === 'available' ? availableMissions : missions

  const totalXPAvailable = activeMissions.reduce((sum, m) => sum + m.xpReward, 0)
  const completedActive = activeMissions.filter(m => m.progress >= m.total).length

  return (
    <div style={{ maxWidth: 820, paddingBottom: 48 }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div className="page-eyebrow">Mission Board</div>
        <h1 className="page-heading">Missions</h1>
        <p className="page-subtitle">Complete missions to earn XP across all three pillars</p>
      </div>

      {/* Pillar stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 28 }}>
        {Object.entries(PILLAR_INFO).map(([key, info]) => {
          const { Icon } = info
          const pillarMissions = activeMissions.filter(m => m.pillar === key)
          const pillarXP = pillarMissions.reduce((s, m) => s + m.xpReward, 0)
          return (
            <div key={key} className="card" style={{ padding: '18px 20px', borderColor: `${info.color}30`, background: `${info.color}08` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <Icon size={15} color={info.color} />
                <span style={{ fontSize: 13, fontWeight: 700, color: info.color, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                  {info.label}
                </span>
              </div>
              <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 26, fontWeight: 900, color: info.color }}>
                +{pillarXP}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 3 }}>
                XP available · {pillarMissions.length} missions
              </div>
            </div>
          )
        })}
      </div>

      {completedActive > 0 && (
        <div style={{
          marginBottom: 20, padding: '14px 18px', borderRadius: 10,
          background: 'rgba(45,144,96,0.12)', border: '1px solid rgba(45,144,96,0.3)',
          display: 'flex', alignItems: 'center', gap: 10,
          fontSize: 15, color: 'var(--emerald)', fontWeight: 500,
        }}>
          <span style={{ fontSize: 20 }}>✓</span>
          <span><strong>{completedActive} mission{completedActive > 1 ? 's' : ''}</strong> completed and ready to claim!</span>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 4, width: 'fit-content' }}>
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: '9px 20px', borderRadius: 8, border: 'none',
              background: tab === t.key ? 'rgba(168,136,224,0.2)' : 'transparent',
              color: tab === t.key ? 'var(--amethyst)' : 'var(--text-muted)',
              fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 14,
              cursor: 'pointer', transition: 'all 0.15s',
            }}
          >
            {t.label}
            <span style={{ marginLeft: 6, fontSize: 12, opacity: 0.7 }}>
              ({t.key === 'active' ? activeMissions.length : t.key === 'available' ? availableMissions.length : missions.length})
            </span>
          </button>
        ))}
      </div>

      {/* Mission list — click to open modal */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {displayMissions.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 56, color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 36, marginBottom: 14 }}>🎯</div>
            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 15 }}>No missions here</div>
          </div>
        ) : (
          displayMissions.map(m => (
            <div key={m.id} onClick={() => setSelectedMission(m)} style={{ cursor: 'pointer' }}>
              <MissionCard mission={m} />
            </div>
          ))
        )}
      </div>

      {/* XP summary bar */}
      <div style={{ marginTop: 28, padding: '18px 22px', borderRadius: 12, background: 'rgba(168,136,224,0.08)', border: '1px solid rgba(168,136,224,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Total XP available from active missions</div>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 26, fontWeight: 900, color: 'var(--amethyst)' }}>
            +{totalXPAvailable} XP
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Active missions</div>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 26, fontWeight: 900, color: 'var(--text-primary)' }}>
            {activeMissions.length}
          </div>
        </div>
      </div>

      {selectedMission && (
        <MissionModal mission={selectedMission} onClose={() => setSelectedMission(null)} />
      )}
    </div>
  )
}
