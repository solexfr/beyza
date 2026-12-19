import {createContext, useContext, useEffect, useState, useCallback} from 'react'
import {Account, account, api, save, read} from './api'

type Ctx = {user: Account | null | undefined, set: (u: Account | null) => void, logout: () => Promise<void>, theme: string, toggleTheme: () => void}
const Session = createContext<Ctx>(null!)
export const useSession = () => useContext(Session)
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('beyza') : null

export function SessionProvider({children}: {children: React.ReactNode}) {
  const [user, setUser] = useState<Account | null>()
  const [theme, setTheme] = useState(read('beyza-theme') === 'dark' ? 'dark' : 'light')
  const set = useCallback((u: Account | null) => {
    if (read('beyza-owner') !== (u?.id || null)) save('beyza-package')
    save('beyza-owner', u?.id)
    account(u?.id || '')
    setUser(u)
  }, [])
  useEffect(() => {
    let live = true
    const sync = () => api('session').then(u => { if (live) set(u) }, () => { if (live) set(null) })
    sync()
    const expired = () => set(null)
    window.addEventListener('expired', expired)
    channel?.addEventListener('message', sync)
    return () => { live = false; window.removeEventListener('expired', expired); channel?.removeEventListener('message', sync) }
  }, [set])
  useEffect(() => { document.documentElement.dataset.theme = theme; save('beyza-theme', theme) }, [theme])
  async function logout() { await api('auth/logout', {}); set(null); channel?.postMessage('logout') }
  function login(u: Account | null) { set(u); if (u) channel?.postMessage('login') }
  return <Session.Provider value={{user, set: login, logout, theme, toggleTheme: () => setTheme(t => t === 'dark' ? 'light' : 'dark')}}>{children}</Session.Provider>
}
