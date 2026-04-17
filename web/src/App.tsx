import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { AppProvider, useApp } from './context/AppContext'
import { queryClient } from './lib/queryClient'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import Leaderboard from './pages/Leaderboard'
import Badges from './pages/Badges'
import Missions from './pages/Missions'
import AdminPanel from './pages/AdminPanel'
import Enrollment from './pages/Enrollment'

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

function ErrorScreen({ message }: { message: string | null }) {
  return (
    <div style={{
      display: 'flex', height: '100vh',
      alignItems: 'center', justifyContent: 'center',
      background: '#000', flexDirection: 'column', gap: 16, padding: 40,
      textAlign: 'center',
    }}>
      <div style={{ fontSize: 36 }}>⚠️</div>
      <div style={{
        fontFamily: 'Orbitron, monospace', fontSize: 16,
        color: 'var(--ruby)', letterSpacing: '0.06em',
      }}>
        Connection Error
      </div>
      <div style={{ color: 'var(--text-muted)', fontSize: 14, maxWidth: 460, lineHeight: 1.6 }}>
        {message || 'Could not reach the API. Make sure the backend is running and VITE_API_URL is set.'}
      </div>
    </div>
  )
}

function AppRoutes() {
  const { loadingState, loadError } = useApp()

  if (loadingState === 'loading') return <LoadingScreen />
  if (loadingState === 'error') return <ErrorScreen message={loadError} />

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="badges" element={<Badges />} />
        <Route path="missions" element={<Missions />} />
        <Route path="admin" element={<AdminPanel />} />
      </Route>
      <Route path="/enroll" element={<Enrollment />} />
    </Routes>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppProvider>
    </QueryClientProvider>
  )
}
