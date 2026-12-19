// Yeni arayüz. Eski arayüz legacy/ui-v1 içinde, korunacak işlevler UI_FUNKSIONALLIQ.md listesinde.
import {useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {createBrowserRouter, RouterProvider, Outlet, useLocation} from 'react-router-dom'
import {Landing, Soon} from './landing'
import {Login, Register} from './auth'
import {SessionProvider, useSession} from './session'
import {AppShell, Dashboard, ShellSoon} from './dashboard'
import './style.css'

function Shell() {
  const {pathname, hash} = useLocation(), {user} = useSession()
  useLayoutEffect(() => {
    const el = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (el) el.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash, user === undefined])
  if (user === undefined) return <p role="status" className="booting">Oturum kontrol ediliyor…</p>
  return <Outlet />
}

// Oturum açıkken ana sayfa yerine ana panel açılır.
function Home() { const {user} = useSession(); return user ? <AppShell><Dashboard /></AppShell> : <Landing /> }
function Member({title}: {title: string}) { const {user} = useSession(); return user ? <AppShell><ShellSoon title={title} /></AppShell> : <Soon /> }

const router = createBrowserRouter([{element: <SessionProvider><Shell /></SessionProvider>, children: [
  {path: '/', element: <Home />},
  {path: '/courses/*', element: <Member title="Dersler" />},
  {path: '/community/*', element: <Member title="Topluluk ve mentorlar" />},
  {path: '/settings/*', element: <Member title="Ayarlar" />},
  {path: '/login', element: <Login />},
  {path: '/register', element: <Register />},
  {path: '*', element: <Soon />},
]}])

if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(list => list.forEach(r => r.unregister())).catch(() => {})
createRoot(document.getElementById('root')!).render(<RouterProvider router={router} />)