import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { queryKeys } from '../lib/queryClient'
import type {
  EnrollStatus,
  Enrollment,
  EnrollmentCreate,
  Member,
  MemberRole,
  Mission,
  Notification,
} from '../lib/types'

export const CURRENT_USER_ID = '1'

type LoadingState = 'loading' | 'ready' | 'error'

interface AppContextValue {
  currentUser: Member | undefined
  users: Member[]
  enrollments: Enrollment[]
  missions: Mission[]
  setMissions: (m: Mission[]) => void
  notifications: Notification[]
  loadingState: LoadingState
  loadError: string | null
  addNotification: (n: Omit<Notification, 'id'>) => void
  dismissNotification: (id: number) => void
  approveEnrollment: (id: string) => void
  rejectEnrollment: (id: string) => void
  grantAdmin: (id: string) => void
  revokeAdmin: (id: string) => void
  submitEnrollment: (data: EnrollmentCreate) => Promise<void>
  unlockBadgeForCurrentUser: (badgeId: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient()
  const [notifications, setNotifications] = useState<Notification[]>([])
  // local missions buffer used only for optimistic UI updates; the source of truth is the query
  const [missionsOverride, setMissionsOverride] = useState<Mission[] | null>(null)

  const membersQuery = useQuery({
    queryKey: queryKeys.members,
    queryFn: () => api.members.list(),
  })
  const missionsQuery = useQuery({
    queryKey: queryKeys.missions(CURRENT_USER_ID),
    queryFn: () => api.missions.listForMember(CURRENT_USER_ID),
  })
  const enrollmentsQuery = useQuery({
    queryKey: queryKeys.enrollments,
    queryFn: () => api.enrollments.list(),
  })

  const users: Member[] = membersQuery.data ?? []
  const missions: Mission[] = missionsOverride ?? missionsQuery.data ?? []
  const enrollments: Enrollment[] = enrollmentsQuery.data ?? []
  const currentUser = users.find(u => u.id === CURRENT_USER_ID)

  const anyLoading = membersQuery.isPending || missionsQuery.isPending || enrollmentsQuery.isPending
  const anyError = membersQuery.error || missionsQuery.error || enrollmentsQuery.error

  const loadingState: LoadingState = anyError ? 'error' : anyLoading ? 'loading' : 'ready'
  const loadError: string | null = anyError ? (anyError as Error).message : null

  // ── Notifications ────────────────────────────────────────────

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

  // ── Mutations ────────────────────────────────────────────────

  const setEnrollmentStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: EnrollStatus }) =>
      api.enrollments.setStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.enrollments }),
  })

  const approveEnrollment = useCallback(
    (enrollmentId: string) => {
      const enrollment = enrollments.find(e => e.id === enrollmentId)
      setEnrollmentStatusMutation.mutate(
        { id: enrollmentId, status: 'approved' },
        {
          onSuccess: () => {
            if (enrollment) {
              addNotification({
                type: 'success',
                title: 'Enrollment Approved',
                message: `${enrollment.name} has been admitted to aiRA Insider.`,
              })
            }
          },
          onError: (err: Error) => {
            addNotification({ type: 'warning', title: 'Error', message: err.message })
          },
        }
      )
    },
    [enrollments, setEnrollmentStatusMutation, addNotification]
  )

  const rejectEnrollment = useCallback(
    (enrollmentId: string) => {
      const enrollment = enrollments.find(e => e.id === enrollmentId)
      setEnrollmentStatusMutation.mutate(
        { id: enrollmentId, status: 'rejected' },
        {
          onSuccess: () => {
            if (enrollment) {
              addNotification({
                type: 'warning',
                title: 'Enrollment Rejected',
                message: `${enrollment.name}'s application has been declined.`,
              })
            }
          },
          onError: (err: Error) => {
            addNotification({ type: 'warning', title: 'Error', message: err.message })
          },
        }
      )
    },
    [enrollments, setEnrollmentStatusMutation, addNotification]
  )

  const setRoleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: MemberRole }) => api.members.setRole(id, role),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.members }),
  })

  const grantAdmin = useCallback(
    (userId: string) => {
      const user = users.find(u => u.id === userId)
      setRoleMutation.mutate(
        { id: userId, role: 'admin' },
        {
          onSuccess: () => {
            if (user) {
              addNotification({
                type: 'success',
                title: 'Admin Access Granted',
                message: `${user.name} now has admin privileges.`,
              })
            }
          },
          onError: (err: Error) => {
            addNotification({ type: 'warning', title: 'Error', message: err.message })
          },
        }
      )
    },
    [users, setRoleMutation, addNotification]
  )

  const revokeAdmin = useCallback(
    (userId: string) => {
      const user = users.find(u => u.id === userId)
      if (!user || user.id === CURRENT_USER_ID) return
      setRoleMutation.mutate(
        { id: userId, role: 'member' },
        {
          onSuccess: () => {
            addNotification({
              type: 'warning',
              title: 'Admin Access Revoked',
              message: `${user.name} has been returned to member status.`,
            })
          },
          onError: (err: Error) => {
            addNotification({ type: 'warning', title: 'Error', message: err.message })
          },
        }
      )
    },
    [users, setRoleMutation, addNotification]
  )

  const createEnrollmentMutation = useMutation({
    mutationFn: (data: EnrollmentCreate) => api.enrollments.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.enrollments }),
  })

  const submitEnrollment = useCallback(
    async (data: EnrollmentCreate) => {
      try {
        await createEnrollmentMutation.mutateAsync(data)
        addNotification({
          type: 'badge',
          title: 'Application Submitted!',
          message: 'Your aiRA Insider application is under review.',
        })
      } catch (err) {
        addNotification({
          type: 'warning',
          title: 'Submission Failed',
          message: (err as Error).message,
        })
        throw err
      }
    },
    [createEnrollmentMutation, addNotification]
  )

  const unlockBadgeMutation = useMutation({
    mutationFn: ({ memberId, badgeId }: { memberId: string; badgeId: string }) =>
      api.members.unlockBadge(memberId, badgeId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.members }),
  })

  const unlockBadgeForCurrentUser = useCallback(
    (badgeId: string) => {
      if (!currentUser) return
      if (currentUser.unlockedBadges.includes(badgeId)) return
      unlockBadgeMutation.mutate({ memberId: CURRENT_USER_ID, badgeId })
    },
    [currentUser, unlockBadgeMutation]
  )

  const setMissions = useCallback((next: Mission[]) => setMissionsOverride(next), [])

  const value: AppContextValue = {
    currentUser,
    users,
    enrollments,
    missions,
    setMissions,
    notifications,
    loadingState,
    loadError,
    addNotification,
    dismissNotification,
    approveEnrollment,
    rejectEnrollment,
    grantAdmin,
    revokeAdmin,
    submitEnrollment,
    unlockBadgeForCurrentUser,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
