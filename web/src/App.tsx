import type { ReactElement } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { AppProvider, useApp, type AuthStatus } from './context/AppContext'
import { queryClient } from './lib/queryClient'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import Leaderboard from './pages/Leaderboard'
import Badges from './pages/Badges'
import Missions from './pages/Missions'
import AdminPanel from './pages/AdminPanel'
import Login from './pages/Login'
import CompleteProfile from './pages/CompleteProfile'
import Waitlist from './pages/Waitlist'

function LoadingScreen() {
  return (
    <div style={{
      display: 'flex', height: '100vh',
      alignItems: 'center', justifyContent: 'center',
      background: '#000', flexDirection: 'column', gap: 18,
    }}>
      <div style={{
        width: 44, height: 44, border: '3px solid rgba(168,136,224,0.2)',
        borderTopColor: 'var(--amethyst)', borderRadius: '50%',
        animation: 'aira-spin 0.7s linear infinite',
      }} />
      <div style={{
        fontFamily: 'Orbitron, monospace', fontSize: 13,
        color: 'var(--text-muted)', letterSpacing: '0.12em',
      }}>
        LOADING
      </div>
      <style>{`@keyframes aira-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

// Redirect destination for a given auth status
function defaultRouteFor(status: AuthStatus): string {
  switch (status) {
    case 'anon':           return '/login'
    case 'needs-profile':  return '/complete-profile'
    case 'pending':        return '/waitlist'
    case 'rejected':       return '/waitlist'
    case 'active':         return '/dashboard'
    case 'admin':          return '/dashboard'
    default:               return '/'
  }
}

function RequireStatus({ allowed, children }: { allowed: AuthStatus[]; children: ReactElement }) {
  const { authStatus } = useApp()
  if (authStatus === 'loading') return <LoadingScreen />
  if (!allowed.includes(authStatus)) return <Navigate to={defaultRouteFor(authStatus)} replace />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public (anon only) */}
      <Route path="/login" element={
        <RequireStatus allowed={['anon']}><Login /></RequireStatus>
      } />

      {/* Signed in but needs to fill profile form */}
      <Route path="/complete-profile" element={
        <RequireStatus allowed={['needs-profile']}><CompleteProfile /></RequireStatus>
      } />

      {/* Signed in + member row exists but not yet approved (or rejected) */}
      <Route path="/waitlist" element={
        <RequireStatus allowed={['pending', 'rejected']}><Waitlist /></RequireStatus>
      } />

      {/* Full app — active or admin */}
      <Route path="/" element={
        <RequireStatus allowed={['active', 'admin']}><Layout /></RequireStatus>
      }>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard"   element={<Dashboard />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="badges"      element={<Badges />} />
        <Route path="missions"    element={<Missions />} />
        <Route path="admin"       element={
          <RequireStatus allowed={['admin']}><AdminPanel /></RequireStatus>
        } />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<RedirectByStatus />} />
    </Routes>
  )
}

function RedirectByStatus() {
  const { authStatus } = useApp()
  if (authStatus === 'loading') return <LoadingScreen />
  return <Navigate to={defaultRouteFor(authStatus)} replace />
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppProvider>
          <AppRoutes />
        </AppProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
