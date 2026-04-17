import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import Leaderboard from './pages/Leaderboard'
import Badges from './pages/Badges'
import Missions from './pages/Missions'
import AdminPanel from './pages/AdminPanel'
import Enrollment from './pages/Enrollment'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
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
      </BrowserRouter>
    </AppProvider>
  )
}
