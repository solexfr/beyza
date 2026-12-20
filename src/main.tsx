import {Community} from './community'
import {UsageNotice} from './credits'
import {useUi} from './locale'
// Yeni arayüz. Eski arayüz legacy/ui-v1 içinde, korunacak işlevler UI_FUNKSIONALLIQ.md listesinde.
import {useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {createBrowserRouter, RouterProvider, Outlet, useLocation} from 'react-router-dom'
import {Landing, Soon} from './landing'
import {Login, Register} from './auth'
import {SessionProvider, useSession} from './session'
import {AppShell, Dashboard, ShellSoon} from './dashboard'
import {HelpPage, ResourceSearch} from './header-pages'
import {SchoolPage} from './school'
import {LessonPage} from './lesson'
import {PencilPage} from './pencil'
import {Settings} from './settings'
import {Access} from './access'
import './style.css'
import './gloss.css'
import './channel.css'

function Shell() {
  const ui = useUi()

  const {pathname, hash} = useLocation(), {user} = useSession()
  useLayoutEffect(() => {
    const el = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (el) el.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash, user === undefined])
  if (user === undefined) return <p role="status" className="booting">{ui("Oturum kontrol ediliyor…")}</p>
  return <><Access/>{user && <UsageNotice key={user.id}/>}<Outlet /></>
}

// Oturum açıkken ana sayfa yerine ana panel açılır.
function Home() { const {user} = useSession(); return user ? <AppShell><Dashboard /></AppShell> : <Landing /> }
function Member({title}: {title: string}) { const {user} = useSession(); return user ? <AppShell><ShellSoon title={title} /></AppShell> : <Soon /> }

const router = createBrowserRouter([{element: <SessionProvider><Shell /></SessionProvider>, children: [
  {path: '/', element: <Home />},
  {path: '/school', element: <SchoolPage />},
  {path: '/pencil', element: <PencilPage />},
  {path: '/courses', element: <ResourceSearch courses />},
  {path: '/courses/:id', element: <LessonPage />},
  {path: '/courses/*', element: <Member title="Dersler" />},
  {path:'/community/channel/:channel',element:<Community/>},
  {path:'/community/*',element:<Community/>},
  {path:'/mentors',element:<Community/>},
  {path:'/inbox',element:<Community/>},
  {path: '/resources', element: <ResourceSearch />},
  {path: '/settings/help', element: <HelpPage />},
  {path: '/settings', element: <Settings />},
  {path: '/settings/:section', element: <Settings />},
  {path: '/settings/*', element: <Member title="Ayarlar" />},
  {path: '/login', element: <Login />},
  {path: '/register', element: <Register />},
  {path: '*', element: <Soon />},
]}])

if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(list => list.forEach(r => r.unregister())).catch(() => {})
createRoot(document.getElementById('root')!).render(<RouterProvider router={router} />)
