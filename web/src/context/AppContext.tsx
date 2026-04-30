import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { queryKeys } from '../lib/queryClient'
import { supabase } from '../lib/supabaseClient'
import type {
  Member,
  MemberCreate,
  MemberRole,
  MemberStatus,
  Mission,
  Notification,
} from '../lib/types'

export type AuthStatus =
  | 'loading'          // still figuring out session / fetching /me
  | 'anon'             // no Supabase session
  | 'needs-profile'    // session exists but no members row yet
  | 'pending'          // members row exists, status = pending
  | 'rejected'         // members row exists, status = rejected
  | 'active'           // members row exists, status = active, role = member
  | 'admin'            // members row exists, status = active, role = admin

interface AppContextValue {
  session: Session | null
  sessionEmail: string | null
  currentUser: Member | undefined
  users: Member[]
  missions: Mission[]
  setMissions: (m: Mission[]) => void
  notifications: Notification[]
  authStatus: AuthStatus
  addNotification: (n: Omit<Notification, 'id'>) => void
  dismissNotification: (id: number) => void
  // Auth actions
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
  completeProfile: (data: MemberCreate) => Promise<void>
  // Admin actions
  approveMember: (id: string) => void
  rejectMember: (id: string) => void
  grantAdmin: (id: string) => void
  revokeAdmin: (id: string) => void
  deleteMember: (id: string) => void
  unlockBadgeForCurrentUser: (badgeId: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient()
  const [session, setSession] = useState<Session | null>(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [missionsOverride, setMissionsOverride] = useState<Mission[] | null>(null)

  // ── Session subscription ────────────────────────────────────

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session)
      setSessionLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
    })
    return () => {
      mounted = false
      sub.subscription.unsubscribe()
    }
  }, [])

  // ── /me query ───────────────────────────────────────────────
  // retry: false so a 404 (no member yet) doesn't thrash requests
  const meQuery = useQuery<Member | null>({
    queryKey: queryKeys.me,
    queryFn: async () => {
      try {
        return await api.auth.me()
      } catch (err) {
        const e = err as Error & { status?: number }
        if (e.status === 404) return null
        throw err
      }
    },
    enabled: !!session,
    retry: false,
    // Poll periodically so the waitlist page auto-advances when admin approves
    refetchInterval: (query) => {
      const data = query.state.data
      return data?.status === 'pending' ? 30_000 : false
    },
  })

  // ── Members / missions (enabled only once active) ───────────

  const me = meQuery.data ?? undefined
  const isAuthed = !!session && me?.status === 'active'

  const membersQuery = useQuery({
    queryKey: queryKeys.members,
    queryFn: () => api.members.list(),
    enabled: isAuthed,
  })
  const missionsQuery = useQuery({
    queryKey: queryKeys.missions(me?.id ?? ''),
    queryFn: () => api.missions.listForMember(me!.id),
    enabled: isAuthed && !!me?.id,
  })

  const users: Member[] = membersQuery.data ?? []
  const missions: Mission[] = missionsOverride ?? missionsQuery.data ?? []

  // ── Derived authStatus ──────────────────────────────────────

  let authStatus: AuthStatus
  if (sessionLoading || meQuery.isPending) {
    authStatus = session ? 'loading' : (sessionLoading ? 'loading' : 'anon')
  } else if (!session) {
    authStatus = 'anon'
  } else if (meQuery.isError) {
    // Non-404 error (401/network/etc) — treat as anon to be safe
    authStatus = 'anon'
  } else if (!me) {
    authStatus = 'needs-profile'
  } else if (me.status === 'pending') {
    authStatus = 'pending'
  } else if (me.status === 'rejected') {
    authStatus = 'rejected'
  } else if (me.role === 'admin') {
    authStatus = 'admin'
  } else {
    authStatus = 'active'
  }

  // ── Notifications ───────────────────────────────────────────

  const addNotification = useCallback((notif: Omit<Notification, 'id'>) => {
    const id = Date.now() + Math.random()
    setNotifications(prev => [...prev, { ...notif, id }])
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id))
    }, 4500)
  }, [])

  const dismissNotification = useCallback((id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  // ── Auth actions ────────────────────────────────────────────

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
    if (error) addNotification({ type: 'warning', title: 'Sign-in failed', message: error.message })
  }, [addNotification])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    qc.clear()  // wipe all cached data on sign-out
  }, [qc])

  const completeProfile = useCallback(async (data: MemberCreate) => {
    try {
      const member = await api.auth.signup(data)
      qc.setQueryData(queryKeys.me, member)
      addNotification({
        type: member.status === 'active' ? 'success' : 'badge',
        title: member.status === 'active' ? 'Welcome!' : 'Application Submitted',
        message: member.status === 'active'
          ? 'You have admin access. Welcome to aiRA Insider.'
          : 'An admin will review your application shortly.',
      })
    } catch (err) {
      const e = err as Error & { status?: number }
      if (e.status === 403) {
        addNotification({
          type: 'warning',
          title: 'Domain Not Allowed',
          message: 'Only @capillarytech.com emails can join.',
        })
        await supabase.auth.signOut()
      } else {
        addNotification({ type: 'warning', title: 'Signup Failed', message: e.message })
      }
      throw err
    }
  }, [qc, addNotification])

  // ── Admin mutations ─────────────────────────────────────────

  const setStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: MemberStatus }) =>
      api.members.setStatus(id, status as Exclude<MemberStatus, 'pending'>),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.members })
      qc.invalidateQueries({ queryKey: queryKeys.pendingMembers })
    },
  })

  const approveMember = useCallback((id: string) => {
    const m = users.find(u => u.id === id) ?? (qc.getQueryData<Member[]>(queryKeys.pendingMembers) || []).find(u => u.id === id)
    setStatusMutation.mutate({ id, status: 'active' }, {
      onSuccess: () => m && addNotification({
        type: 'success', title: 'Member Approved',
        message: `${m.name} is now active.`,
      }),
      onError: (err) => addNotification({ type: 'warning', title: 'Error', message: (err as Error).message }),
    })
  }, [users, qc, setStatusMutation, addNotification])

  const rejectMember = useCallback((id: string) => {
    const m = (qc.getQueryData<Member[]>(queryKeys.pendingMembers) || []).find(u => u.id === id)
    setStatusMutation.mutate({ id, status: 'rejected' }, {
      onSuccess: () => m && addNotification({
        type: 'warning', title: 'Member Rejected',
        message: `${m.name}'s application was declined.`,
      }),
      onError: (err) => addNotification({ type: 'warning', title: 'Error', message: (err as Error).message }),
    })
  }, [qc, setStatusMutation, addNotification])

  const setRoleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: MemberRole }) => api.members.setRole(id, role),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.members }),
  })

  const grantAdmin = useCallback((userId: string) => {
    const user = users.find(u => u.id === userId)
    setRoleMutation.mutate({ id: userId, role: 'admin' }, {
      onSuccess: () => user && addNotification({
        type: 'success', title: 'Admin Access Granted',
        message: `${user.name} now has admin privileges.`,
      }),
      onError: (err) => addNotification({ type: 'warning', title: 'Error', message: (err as Error).message }),
    })
  }, [users, setRoleMutation, addNotification])

  const revokeAdmin = useCallback((userId: string) => {
    const user = users.find(u => u.id === userId)
    if (!user || user.id === me?.id) return
    setRoleMutation.mutate({ id: userId, role: 'member' }, {
      onSuccess: () => addNotification({
        type: 'warning', title: 'Admin Access Revoked',
        message: `${user.name} has been returned to member status.`,
      }),
      onError: (err) => addNotification({ type: 'warning', title: 'Error', message: (err as Error).message }),
    })
  }, [users, me?.id, setRoleMutation, addNotification])

  const deleteMemberMutation = useMutation({
    mutationFn: (id: string) => api.members.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.members })
      qc.invalidateQueries({ queryKey: queryKeys.pendingMembers })
    },
  })

  const deleteMember = useCallback((userId: string) => {
    const user = users.find(u => u.id === userId)
    if (!user || user.id === me?.id) return
    deleteMemberMutation.mutate(userId, {
      onSuccess: () => addNotification({
        type: 'warning', title: 'Member Deleted',
        message: `${user.name} has been removed.`,
      }),
      onError: (err) => addNotification({ type: 'warning', title: 'Error', message: (err as Error).message }),
    })
  }, [users, me?.id, deleteMemberMutation, addNotification])

  // ── Badges ──────────────────────────────────────────────────

  const unlockBadgeMutation = useMutation({
    mutationFn: ({ memberId, badgeId }: { memberId: string; badgeId: string }) =>
      api.members.unlockBadge(memberId, badgeId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.members })
      qc.invalidateQueries({ queryKey: queryKeys.me })
    },
  })

  const unlockBadgeForCurrentUser = useCallback((badgeId: string) => {
    if (!me) return
    if (me.unlockedBadges.includes(badgeId)) return
    unlockBadgeMutation.mutate({ memberId: me.id, badgeId })
  }, [me, unlockBadgeMutation])

  const setMissions = useCallback((next: Mission[]) => setMissionsOverride(next), [])

  const value: AppContextValue = {
    session,
    sessionEmail: session?.user.email ?? null,
    currentUser: me,
    users,
    missions,
    setMissions,
    notifications,
    authStatus,
    addNotification,
    dismissNotification,
    signInWithGoogle,
    signOut,
    completeProfile,
    approveMember,
    rejectMember,
    grantAdmin,
    revokeAdmin,
    deleteMember,
    unlockBadgeForCurrentUser,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
