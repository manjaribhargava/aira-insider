import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { queryKeys } from '../lib/queryClient'
import { JEWEL_HEX, JEWEL_GLOW } from '../data/mockData'
import UserModal from '../components/ui/UserModal'
import Modal from '../components/ui/Modal'
import {
  ShieldCheck, ShieldOff, Check, X, Clock, Users, ClipboardList,
  ChevronDown, ChevronUp, Trash2,
} from 'lucide-react'
import type { Member } from '../lib/types'

const TABS = [
  { key: 'queue',   label: 'Pending Members', Icon: ClipboardList },
  { key: 'members', label: 'Members',         Icon: Users },
] as const

function PendingMemberCard({
  member,
  onApprove,
  onReject,
}: {
  member: Member
  onApprove: (id: string) => void
  onReject: (id: string) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const date = new Date(member.joined).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
  const displayName = [member.firstName, member.lastName].filter(Boolean).join(' ') || member.name

  return (
    <div className="card card-clickable" style={{ borderColor: 'rgba(196,146,42,0.2)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div style={{
              width: 42, height: 42, borderRadius: '50%', flexShrink: 0,
              background: 'rgba(168,136,224,0.15)', border: '1px solid rgba(168,136,224,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'Orbitron, monospace', fontWeight: 800, fontSize: 13, color: 'var(--amethyst)',
            }}>
              {member.avatar}
            </div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)' }}>{displayName}</div>
              <div style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 500 }}>{member.email}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16, fontSize: 14, color: 'var(--text-secondary)', flexWrap: 'wrap', marginBottom: 10, fontWeight: 500 }}>
            <span>🏢 {member.org}</span>
            {member.jobTitle && <span>💼 {member.jobTitle}</span>}
            <span>📅 {date}</span>
          </div>
          {member.why && (
            <>
              <button
                onClick={() => setExpanded(v => !v)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                  color: 'var(--amethyst)', fontSize: 14, fontWeight: 600,
                  display: 'flex', alignItems: 'center', gap: 5,
                }}
              >
                {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                {expanded ? 'Hide motivation' : 'View motivation'}
              </button>
              {expanded && (
                <p style={{
                  marginTop: 12, padding: '14px 16px', borderRadius: 10,
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
                  fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7,
                  fontStyle: 'italic',
                }}>
                  "{member.why}"
                </p>
              )}
            </>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12, flexShrink: 0 }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            padding: '4px 12px', borderRadius: 7,
            background: 'rgba(196,146,42,0.12)', border: '1px solid rgba(196,146,42,0.3)',
            color: 'var(--topaz)', fontSize: 13, fontWeight: 600,
          }}>
            <Clock size={12} />Pending
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => onApprove(member.id)} style={{ padding: '8px 16px', background: 'rgba(45,144,96,0.15)', border: '1px solid rgba(45,144,96,0.4)', color: 'var(--emerald)', borderRadius: 9 }}>
              <Check size={14} /> Approve
            </button>
            <button className="btn" onClick={() => onReject(member.id)} style={{ padding: '8px 16px', background: 'rgba(196,80,112,0.12)', border: '1px solid rgba(196,80,112,0.35)', color: 'var(--ruby)', borderRadius: 9 }}>
              <X size={14} /> Reject
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AdminPanel() {
  const { currentUser, users, approveMember, rejectMember, grantAdmin, revokeAdmin, deleteMember } = useApp()
  const [tab, setTab] = useState<'queue' | 'members'>('queue')
  const [selectedUser, setSelectedUser] = useState<(Member & { rank: number }) | null>(null)
  const [confirmRevoke, setConfirmRevoke] = useState<Member | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Member | null>(null)

  const pendingQuery = useQuery({
    queryKey: queryKeys.pendingMembers,
    queryFn: () => api.members.listPending(),
    enabled: currentUser?.role === 'admin',
  })
  const pending = pendingQuery.data ?? []

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 16 }}>
        <ShieldOff size={52} color="var(--ruby)" />
        <h2 style={{ fontFamily: 'Orbitron, monospace', fontSize: 22, color: 'var(--text-secondary)' }}>Access Denied</h2>
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', fontSize: 15 }}>Admin privileges are required to view this page.</p>
      </div>
    )
  }

  const sortedUsers = [...users].sort((a, b) => {
    const ta = a.xp.actions + a.xp.feedback + a.xp.streak
    const tb = b.xp.actions + b.xp.feedback + b.xp.streak
    return tb - ta
  })

  return (
    <div style={{ maxWidth: 940, paddingBottom: 48 }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div className="page-eyebrow" style={{ color: 'var(--ruby)', display: 'flex', alignItems: 'center', gap: 7 }}>
          <ShieldCheck size={13} color="var(--ruby)" /> Admin Control Center
        </div>
        <h1 className="page-heading">Admin Panel</h1>
        <p className="page-subtitle">Approve members, manage privileges, and prune inactive accounts</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 32 }}>
        {[
          { label: 'Active Members', value: users.length,                                color: 'var(--amethyst)' },
          { label: 'Pending',        value: pending.length,                              color: 'var(--topaz)'    },
          { label: 'Admins',         value: users.filter(u => u.role === 'admin').length, color: 'var(--ruby)'     },
          { label: 'Seed Rows',      value: users.filter(u => !u.authUserId).length,     color: 'var(--sapphire)' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ borderColor: `${s.color}30`, background: `${s.color}08` }}>
            <div className="stat-card__label" style={{ color: s.color }}>{s.label}</div>
            <div className="stat-card__value" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 4, width: 'fit-content' }}>
        {TABS.map(t => {
          const { Icon } = t
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 20px', borderRadius: 8, border: 'none',
                background: tab === t.key ? 'rgba(196,80,112,0.18)' : 'transparent',
                color: tab === t.key ? 'var(--ruby)' : 'var(--text-muted)',
                fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 14,
                cursor: 'pointer', transition: 'all 0.15s',
              }}
            >
              <Icon size={15} />{t.label}
              {t.key === 'queue' && pending.length > 0 && (
                <span style={{ background: 'var(--ruby)', color: '#fff', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontFamily: 'Orbitron, monospace' }}>
                  {pending.length}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Pending Members */}
      {tab === 'queue' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {pendingQuery.isPending ? (
            <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
              Loading...
            </div>
          ) : pending.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 56, color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 36, marginBottom: 14 }}>📋</div>
              <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 15 }}>No pending applications</div>
              <div style={{ fontSize: 13, marginTop: 8 }}>New sign-ups will appear here.</div>
            </div>
          ) : (
            pending.map(m => (
              <PendingMemberCard key={m.id} member={m} onApprove={approveMember} onReject={rejectMember} />
            ))
          )}
        </div>
      )}

      {/* Members */}
      {tab === 'members' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '14px 22px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 80px 80px 180px', gap: 16, fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.09em', textTransform: 'uppercase' }}>
              <span>Member</span>
              <span>Organization</span>
              <span style={{ textAlign: 'right' }}>Total XP</span>
              <span style={{ textAlign: 'center' }}>Role</span>
              <span style={{ textAlign: 'right' }}>Actions</span>
            </div>
          </div>
          {sortedUsers.map((user, idx) => {
            const hex = JEWEL_HEX[user.jewel]
            const glow = JEWEL_GLOW[user.jewel]
            const total = user.xp.actions + user.xp.feedback + user.xp.streak
            const isMe = user.id === currentUser.id
            const isSeed = !user.authUserId
            return (
              <div
                key={user.id}
                style={{
                  padding: '13px 22px',
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                  background: isMe ? `${hex}08` : 'transparent',
                  transition: 'background 0.15s',
                  cursor: 'pointer',
                }}
                onClick={() => setSelectedUser({ ...user, rank: idx + 1 })}
                onMouseEnter={e => { if (!isMe) e.currentTarget.style.background = 'rgba(255,255,255,0.025)' }}
                onMouseLeave={e => { if (!isMe) e.currentTarget.style.background = isMe ? `${hex}08` : 'transparent' }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 80px 80px 180px', gap: 16, alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                      background: `linear-gradient(135deg, ${hex}, ${hex}66)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'Orbitron, monospace', fontWeight: 900, fontSize: 12, color: '#000',
                      boxShadow: `0 0 8px ${glow}`,
                    }}>
                      {user.avatar}
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 600, color: isMe ? hex : 'var(--text-primary)', display: 'flex', gap: 7, alignItems: 'center' }}>
                        {user.name}
                        {isMe && <span style={{ fontSize: 9, fontFamily: 'Orbitron, monospace', color: hex, background: `${hex}20`, padding: '1px 6px', borderRadius: 3 }}>YOU</span>}
                        {isSeed && <span style={{ fontSize: 9, fontFamily: 'Orbitron, monospace', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.06)', padding: '1px 6px', borderRadius: 3 }}>SEED</span>}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>{user.email}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 14, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>
                    {user.org}
                  </div>
                  <div style={{ textAlign: 'right', fontFamily: 'Orbitron, monospace', fontSize: 14, fontWeight: 800, color: hex }}>
                    {total.toLocaleString()}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <span style={{
                      padding: '3px 10px', borderRadius: 6, fontSize: 12, fontWeight: 700,
                      background: user.role === 'admin' ? 'rgba(196,80,112,0.15)' : 'rgba(255,255,255,0.06)',
                      border: `1px solid ${user.role === 'admin' ? 'rgba(196,80,112,0.35)' : 'rgba(255,255,255,0.1)'}`,
                      color: user.role === 'admin' ? 'var(--ruby)' : 'var(--text-muted)',
                      textTransform: 'uppercase', letterSpacing: '0.04em',
                    }}>
                      {user.role}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }} onClick={e => e.stopPropagation()}>
                    {!isMe && user.role !== 'admin' && (
                      <button
                        onClick={() => grantAdmin(user.id)}
                        className="btn"
                        style={{ padding: '6px 10px', fontSize: 12, background: 'rgba(196,80,112,0.1)', border: '1px solid rgba(196,80,112,0.3)', color: 'var(--ruby)', borderRadius: 7 }}
                      >
                        <ShieldCheck size={13} /> Admin
                      </button>
                    )}
                    {!isMe && user.role === 'admin' && (
                      <button
                        onClick={() => setConfirmRevoke(user)}
                        className="btn"
                        style={{ padding: '6px 10px', fontSize: 12, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)', borderRadius: 7 }}
                      >
                        <ShieldOff size={13} /> Revoke
                      </button>
                    )}
                    {!isMe && (
                      <button
                        onClick={() => setConfirmDelete(user)}
                        className="btn"
                        style={{ padding: '6px 10px', fontSize: 12, background: 'rgba(196,80,112,0.08)', border: '1px solid rgba(196,80,112,0.25)', color: 'var(--ruby)', borderRadius: 7 }}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* User profile modal */}
      {selectedUser && (
        <UserModal
          user={selectedUser}
          rank={selectedUser.rank}
          onClose={() => setSelectedUser(null)}
        />
      )}

      {/* Revoke confirm modal */}
      {confirmRevoke && (
        <Modal isOpen title="Revoke Admin Access" accentColor="var(--ruby)" onClose={() => setConfirmRevoke(null)} maxWidth={380}>
          <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 24 }}>
            Are you sure you want to revoke admin access from <strong style={{ color: 'var(--text-primary)' }}>{confirmRevoke.name}</strong>? They will be returned to member status.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button className="btn btn-ghost" onClick={() => setConfirmRevoke(null)}>Cancel</button>
            <button
              className="btn"
              onClick={() => { revokeAdmin(confirmRevoke.id); setConfirmRevoke(null) }}
              style={{ background: 'rgba(196,80,112,0.2)', border: '1px solid rgba(196,80,112,0.4)', color: 'var(--ruby)' }}
            >
              <ShieldOff size={14} /> Revoke Access
            </button>
          </div>
        </Modal>
      )}

      {/* Delete confirm modal */}
      {confirmDelete && (
        <Modal isOpen title="Delete Member" accentColor="var(--ruby)" onClose={() => setConfirmDelete(null)} maxWidth={380}>
          <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 12 }}>
            Delete <strong style={{ color: 'var(--text-primary)' }}>{confirmDelete.name}</strong>?
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 24 }}>
            This permanently removes the member, their earned badges, and mission progress. Cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancel</button>
            <button
              className="btn"
              onClick={() => { deleteMember(confirmDelete.id); setConfirmDelete(null) }}
              style={{ background: 'rgba(196,80,112,0.2)', border: '1px solid rgba(196,80,112,0.4)', color: 'var(--ruby)' }}
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
