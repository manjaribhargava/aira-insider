import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Trophy, Award, Target, ShieldCheck, Zap, LogOut } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { JEWEL_HEX, JEWEL_GLOW, getLevelInfo } from '../../data/mockData'
import UserModal from '../ui/UserModal'

const NAV_ITEMS = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard'   },
  { to: '/leaderboard', icon: Trophy,           label: 'Leaderboard' },
  { to: '/badges',      icon: Award,            label: 'Badges'      },
  { to: '/missions',    icon: Target,           label: 'Missions'    },
]

export default function Sidebar() {
  const { currentUser, users, signOut } = useApp()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  if (!currentUser) return null
  const liveUser = users.find(u => u.id === currentUser.id) || currentUser
  const total = liveUser.xp.actions + liveUser.xp.feedback + liveUser.xp.streak
  const levelInfo = getLevelInfo(total)
  const hex = JEWEL_HEX[liveUser.jewel]
  const glow = JEWEL_GLOW[liveUser.jewel]
  const sortedUsers = [...users].sort((a, b) => (b.xp.actions + b.xp.feedback + b.xp.streak) - (a.xp.actions + a.xp.feedback + a.xp.streak))
  const rank = sortedUsers.findIndex(u => u.id === liveUser.id) + 1

  return (
    <aside style={{
      width: 236,
      flexShrink: 0,
      display: 'flex',
      flexDirection: 'column',
      borderRight: '1px solid rgba(168,136,224,0.1)',
      background: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(14px)',
      position: 'relative',
      zIndex: 2,
      padding: '22px 0',
      overflowY: 'auto',
    }}>
      {/* Logo */}
      <div style={{ padding: '0 20px 26px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 11,
            background: `linear-gradient(135deg, ${hex}, ${hex}88)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 0 18px ${glow}`,
            fontFamily: 'Orbitron, monospace', fontSize: 15, fontWeight: 900, color: '#000',
          }}>
            ai
          </div>
          <div>
            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 14, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '0.05em' }}>
              aiRA
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>
              Insider
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '0 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '0 14px', marginBottom: 8 }}>
          Navigation
        </div>
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '11px 14px', borderRadius: 10,
              textDecoration: 'none',
              fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 15,
              transition: 'all 0.15s',
              color: isActive ? '#fff' : 'var(--text-secondary)',
              background: isActive ? `${hex}22` : 'transparent',
              borderLeft: isActive ? `2px solid ${hex}` : '2px solid transparent',
            })}
          >
            {({ isActive }) => (
              <>
                <Icon size={17} color={isActive ? hex : 'var(--text-muted)'} strokeWidth={2} />
                {label}
              </>
            )}
          </NavLink>
        ))}

        {liveUser.role === 'admin' && (
          <>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '12px 14px 6px' }}>
              Admin
            </div>
            <NavLink
              to="/admin"
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '11px 14px', borderRadius: 10, textDecoration: 'none',
                fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 15,
                transition: 'all 0.15s',
                color: isActive ? '#fff' : 'var(--text-secondary)',
                background: isActive ? 'rgba(196,80,112,0.18)' : 'transparent',
                borderLeft: isActive ? '2px solid var(--ruby)' : '2px solid transparent',
              })}
            >
              {({ isActive }) => (
                <>
                  <ShieldCheck size={17} color={isActive ? 'var(--ruby)' : 'var(--text-muted)'} strokeWidth={2} />
                  Admin Panel
                </>
              )}
            </NavLink>
          </>
        )}

      </nav>

      {/* Streak */}
      <div style={{ padding: '0 14px 14px' }}>
        <div
          onClick={() => navigate('/missions')}
          style={{
            background: 'rgba(196,146,42,0.1)', border: '1px solid rgba(196,146,42,0.22)',
            borderRadius: 10, padding: '11px 14px',
            display: 'flex', alignItems: 'center', gap: 10,
            cursor: 'pointer', transition: 'background 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(196,146,42,0.18)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(196,146,42,0.1)'}
        >
          <Zap size={16} color="var(--topaz)" fill="var(--topaz)" />
          <div>
            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 18, fontWeight: 900, color: 'var(--topaz)', lineHeight: 1 }}>
              {liveUser.streak}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 600, marginTop: 2 }}>
              Day Streak
            </div>
          </div>
        </div>
      </div>

      {/* User card */}
      <div
        onClick={() => setProfileOpen(true)}
        style={{ margin: '0 10px', padding: '14px', borderRadius: 12, background: `${hex}10`, border: `1px solid ${hex}28`, cursor: 'pointer', transition: 'background 0.15s' }}
        onMouseEnter={e => e.currentTarget.style.background = `${hex}1e`}
        onMouseLeave={e => e.currentTarget.style.background = `${hex}10`}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div style={{
            width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
            background: `linear-gradient(135deg, ${hex}, ${hex}66)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Orbitron, monospace', fontWeight: 900, fontSize: 13, color: '#000',
            boxShadow: `0 0 14px ${glow}`,
          }}>
            {liveUser.avatar}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {liveUser.name.split(' ')[0]}
            </div>
            <div style={{ fontSize: 12, color: hex, letterSpacing: '0.04em', textTransform: 'uppercase', fontFamily: 'Orbitron, monospace', fontWeight: 700 }}>
              {levelInfo.name}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 500 }}>
          <span>{total.toLocaleString()} XP</span>
          <span>Lv.{levelInfo.level}</span>
        </div>
        <div style={{ height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${levelInfo.progress * 100}%`,
            background: `linear-gradient(90deg, ${hex}, ${hex}99)`,
            borderRadius: 2, transition: 'width 1s ease',
            boxShadow: `0 0 6px ${glow}`,
          }} />
        </div>
      </div>
      {/* Sign out */}
      <button
        onClick={signOut}
        style={{
          margin: '10px 10px 0',
          padding: '10px 14px',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          background: 'transparent',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 10,
          color: 'var(--text-muted)',
          fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600,
          cursor: 'pointer', transition: 'all 0.15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(196,80,112,0.1)'; e.currentTarget.style.borderColor = 'rgba(196,80,112,0.3)'; e.currentTarget.style.color = 'var(--ruby)' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'var(--text-muted)' }}
      >
        <LogOut size={14} /> Sign Out
      </button>

      {profileOpen && (
        <UserModal user={liveUser} rank={rank} onClose={() => setProfileOpen(false)} />
      )}
    </aside>
  )
}
