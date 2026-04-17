import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { JEWEL_HEX, JEWEL_GLOW, getLevelInfo } from '../data/mockData'
import UserModal from '../components/ui/UserModal'
import { Crown, Zap } from 'lucide-react'

const JEWELS_CYCLE = ['amethyst', 'sapphire', 'emerald', 'topaz', 'ruby']

export default function Leaderboard() {
  const { users, currentUser } = useApp()
  const [selectedUser, setSelectedUser] = useState(null)
  const [selectedRank, setSelectedRank] = useState(null)

  const ranked = [...users]
    .sort((a, b) => {
      const ta = a.xp.actions + a.xp.feedback + a.xp.streak
      const tb = b.xp.actions + b.xp.feedback + b.xp.streak
      return tb - ta
    })
    .map((u, i) => {
      const total = u.xp.actions + u.xp.feedback + u.xp.streak
      const jewel = JEWELS_CYCLE[i % JEWELS_CYCLE.length]
      return { ...u, total, rank: i + 1, jewel }
    })

  const top3 = ranked.slice(0, 3)
  const rest = ranked.slice(3)

  function openUser(user) {
    setSelectedUser(user)
    setSelectedRank(user.rank)
  }

  return (
    <div style={{ maxWidth: 880, paddingBottom: 48 }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div className="page-eyebrow">Global Rankings</div>
        <h1 className="page-heading">Leaderboard</h1>
        <p className="page-subtitle">Live rankings across all {users.length} Insider members · Click any member to view their profile</p>
      </div>

      {/* Top 3 Podium */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 36 }}>
        {[top3[1], top3[0], top3[2]].map((user, podiumIdx) => {
          if (!user) return <div key={podiumIdx} />
          const podiumRank = [2, 1, 3][podiumIdx]
          const hex = JEWEL_HEX[user.jewel]
          const glow = JEWEL_GLOW[user.jewel]
          const levelInfo = getLevelInfo(user.total)
          const isFirst = podiumRank === 1
          const isMe = user.id === currentUser.id
          const medals = ['🥇', '🥈', '🥉']

          return (
            <div
              key={user.id}
              onClick={() => openUser(user)}
              style={{
                position: 'relative',
                textAlign: 'center',
                padding: isFirst ? '32px 16px 26px' : '22px 16px 22px',
                borderRadius: 16,
                background: `linear-gradient(160deg, ${hex}1a, ${hex}08)`,
                border: `1px solid ${hex}${isFirst ? '55' : '30'}`,
                boxShadow: isFirst ? `0 0 50px ${glow}` : 'none',
                transform: isFirst ? 'translateY(-14px)' : 'none',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = `${hex}77`; e.currentTarget.style.transform = isFirst ? 'translateY(-17px)' : 'translateY(-3px)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = `${hex}${isFirst ? '55' : '30'}`; e.currentTarget.style.transform = isFirst ? 'translateY(-14px)' : 'none' }}
            >
              {isFirst && (
                <Crown size={22} color="#FFD700" fill="#FFD700" style={{ position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)' }} />
              )}
              {isMe && (
                <div style={{ position: 'absolute', top: 10, right: 10, fontSize: 10, fontFamily: 'Orbitron, monospace', color: hex, background: `${hex}22`, padding: '2px 7px', borderRadius: 4, letterSpacing: '0.08em' }}>
                  YOU
                </div>
              )}
              <div
                style={{
                  width: isFirst ? 64 : 52, height: isFirst ? 64 : 52,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${hex}, ${hex}66)`,
                  border: `2px solid ${hex}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 12px',
                  fontFamily: 'Orbitron, monospace', fontWeight: 900,
                  fontSize: isFirst ? 20 : 16, color: '#000',
                  boxShadow: `0 0 20px ${glow}`,
                }}
              >
                {user.avatar}
              </div>
              <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 13, fontWeight: 800, color: hex, marginBottom: 4 }}>
                {user.name}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                {user.org}
              </div>
              <div style={{ fontFamily: 'Orbitron, monospace', fontSize: isFirst ? 26 : 20, fontWeight: 900, color: hex, textShadow: `0 0 16px ${glow}` }}>
                {user.total.toLocaleString()}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.08em', marginBottom: 8 }}>XP</div>
              <div className="badge-chip" style={{ background: `${hex}20`, color: hex, border: `1px solid ${hex}35`, fontSize: 11, justifyContent: 'center' }}>
                {medals[podiumRank - 1]} {levelInfo.name}
              </div>
            </div>
          )
        })}
      </div>

      {/* Rest of rankings */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '14px 24px', borderBottom: '1px solid var(--border)' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '50px 1fr 110px 110px 110px 120px',
            gap: 14, fontSize: 11, fontWeight: 700,
            color: 'var(--text-muted)', letterSpacing: '0.09em', textTransform: 'uppercase',
          }}>
            <span>Rank</span>
            <span>Member</span>
            <span style={{ textAlign: 'right' }}>Actions</span>
            <span style={{ textAlign: 'right' }}>Feedback</span>
            <span style={{ textAlign: 'right' }}>Streak</span>
            <span style={{ textAlign: 'right' }}>Total XP</span>
          </div>
        </div>
        {rest.map(user => {
          const hex = JEWEL_HEX[user.jewel]
          const glow = JEWEL_GLOW[user.jewel]
          const levelInfo = getLevelInfo(user.total)
          const isMe = user.id === currentUser.id

          return (
            <div
              key={user.id}
              onClick={() => openUser(user)}
              style={{
                padding: '14px 24px',
                borderBottom: '1px solid rgba(255,255,255,0.04)',
                background: isMe ? `${hex}0a` : 'transparent',
                transition: 'background 0.15s',
                cursor: 'pointer',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = isMe ? `${hex}16` : 'rgba(255,255,255,0.03)' }}
              onMouseLeave={e => { e.currentTarget.style.background = isMe ? `${hex}0a` : 'transparent' }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '50px 1fr 110px 110px 110px 120px', gap: 14, alignItems: 'center' }}>
                <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 14, fontWeight: 800, color: 'var(--text-muted)' }}>
                  #{user.rank}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
                    background: `linear-gradient(135deg, ${hex}, ${hex}66)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'Orbitron, monospace', fontWeight: 900, fontSize: 12, color: '#000',
                    boxShadow: `0 0 12px ${glow}`,
                  }}>
                    {user.avatar}
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: isMe ? hex : 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 7 }}>
                      {user.name}
                      {isMe && <span style={{ fontSize: 9, fontFamily: 'Orbitron, monospace', color: hex, background: `${hex}20`, padding: '2px 6px', borderRadius: 4 }}>YOU</span>}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>{levelInfo.name}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontFamily: 'Orbitron, monospace', fontSize: 13, fontWeight: 700, color: 'var(--amethyst)' }}>
                  {user.xp.actions.toLocaleString()}
                </div>
                <div style={{ textAlign: 'right', fontFamily: 'Orbitron, monospace', fontSize: 13, fontWeight: 700, color: 'var(--emerald)' }}>
                  {user.xp.feedback.toLocaleString()}
                </div>
                <div style={{ textAlign: 'right', fontFamily: 'Orbitron, monospace', fontSize: 13, fontWeight: 700, color: 'var(--topaz)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                  <Zap size={12} color="var(--topaz)" />{user.xp.streak.toLocaleString()}
                </div>
                <div style={{ textAlign: 'right', fontFamily: 'Orbitron, monospace', fontSize: 16, fontWeight: 900, color: hex, textShadow: `0 0 10px ${glow}` }}>
                  {user.total.toLocaleString()}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {selectedUser && (
        <UserModal user={selectedUser} rank={selectedRank} onClose={() => setSelectedUser(null)} />
      )}
    </div>
  )
}
