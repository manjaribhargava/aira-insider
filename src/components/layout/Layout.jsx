import { Outlet } from 'react-router-dom'
import Starfield from '../Starfield'
import Sidebar from './Sidebar'
import NotificationStack from '../ui/NotificationStack'

export default function Layout() {
  return (
    <div style={{ display: 'flex', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <Starfield />
      <Sidebar />
      <main
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          position: 'relative',
          zIndex: 1,
          padding: '36px 40px 48px',
          minWidth: 0,
        }}
      >
        <Outlet />
      </main>
      <NotificationStack />
    </div>
  )
}
