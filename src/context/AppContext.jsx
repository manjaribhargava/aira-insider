import { createContext, useContext, useState, useCallback } from 'react'
import { INITIAL_USERS, INITIAL_ENROLLMENTS, ALL_MISSIONS } from '../data/mockData'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [currentUser] = useState(INITIAL_USERS[0])
  const [users, setUsers] = useState(INITIAL_USERS)
  const [enrollments, setEnrollments] = useState(INITIAL_ENROLLMENTS)
  const [missions, setMissions] = useState(ALL_MISSIONS)
  const [notifications, setNotifications] = useState([])

  const addNotification = useCallback((notif) => {
    const id = Date.now() + Math.random()
    setNotifications(prev => [...prev, { ...notif, id }])
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id))
    }, 4500)
  }, [])

  const dismissNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  const approveEnrollment = useCallback((enrollmentId) => {
    const enrollment = enrollments.find(e => e.id === enrollmentId)
    setEnrollments(prev =>
      prev.map(e => e.id === enrollmentId ? { ...e, status: 'approved' } : e)
    )
    if (enrollment) {
      addNotification({
        type: 'success',
        title: 'Enrollment Approved',
        message: `${enrollment.name} has been admitted to aiRA Insider.`,
      })
    }
  }, [enrollments, addNotification])

  const rejectEnrollment = useCallback((enrollmentId) => {
    const enrollment = enrollments.find(e => e.id === enrollmentId)
    setEnrollments(prev =>
      prev.map(e => e.id === enrollmentId ? { ...e, status: 'rejected' } : e)
    )
    if (enrollment) {
      addNotification({
        type: 'warning',
        title: 'Enrollment Rejected',
        message: `${enrollment.name}'s application has been declined.`,
      })
    }
  }, [enrollments, addNotification])

  const grantAdmin = useCallback((userId) => {
    const user = users.find(u => u.id === userId)
    setUsers(prev =>
      prev.map(u => u.id === userId ? { ...u, role: 'admin' } : u)
    )
    if (user) {
      addNotification({
        type: 'success',
        title: 'Admin Access Granted',
        message: `${user.name} now has admin privileges.`,
      })
    }
  }, [users, addNotification])

  const revokeAdmin = useCallback((userId) => {
    const user = users.find(u => u.id === userId)
    if (user?.id === currentUser.id) return
    setUsers(prev =>
      prev.map(u => u.id === userId ? { ...u, role: 'member' } : u)
    )
    if (user) {
      addNotification({
        type: 'warning',
        title: 'Admin Access Revoked',
        message: `${user.name} has been returned to member status.`,
      })
    }
  }, [users, currentUser.id, addNotification])

  const submitEnrollment = useCallback((data) => {
    const newEnrollment = {
      id: `e${Date.now()}`,
      ...data,
      status: 'pending',
      appliedAt: new Date().toISOString(),
    }
    setEnrollments(prev => [...prev, newEnrollment])
    addNotification({
      type: 'badge',
      title: 'Application Submitted!',
      message: 'Your aiRA Insider application is under review.',
    })
  }, [addNotification])

  const unlockBadgeForCurrentUser = useCallback((badgeId) => {
    setUsers(prev =>
      prev.map(u =>
        u.id === currentUser.id && !u.unlockedBadges.includes(badgeId)
          ? { ...u, unlockedBadges: [...u.unlockedBadges, badgeId] }
          : u
      )
    )
  }, [currentUser.id])

  const value = {
    currentUser,
    users,
    enrollments,
    missions,
    setMissions,
    notifications,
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

export const useApp = () => useContext(AppContext)
