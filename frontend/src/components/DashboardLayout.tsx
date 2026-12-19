import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Activity, ChevronDown, CircleHelp, Cloud, CreditCard, LayoutDashboard, Menu, Settings, ShieldCheck, Sparkles, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Brand } from './Brand'
import { GlobalSearch } from './GlobalSearch'
import { NotificationBell } from './NotificationBell'

const links = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Infrastructure', to: '/dashboard/infrastructure', icon: Cloud },
  { label: 'Cost management', to: '/dashboard/costs', icon: CreditCard, badge: '3' },
  { label: 'Observability', to: '/dashboard/observability', icon: Activity },
  { label: 'Security', to: '/dashboard/security', icon: ShieldCheck },
]

export function DashboardLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const handleLogout = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return <div className="dashboard-shell">
    {menuOpen && <button aria-label="Close navigation" className="sidebar-backdrop lg:hidden" onClick={() => setMenuOpen(false)} />}
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <div className="flex h-[76px] items-center justify-between border-b border-white/[.06] px-6"><Brand /><button className="icon-button lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18} /></button></div>
      <div className="px-4 pt-6"><p className="sidebar-caption">WORKSPACE</p><button className="workspace-switch"><span className="workspace-logo">N</span><span className="min-w-0 flex-1 text-left"><span className="block truncate text-xs font-semibold text-slate-200">Northstar Labs</span><span className="mt-1 block text-[10px] text-slate-500">Enterprise plan</span></span><ChevronDown size={14} className="text-slate-500" /></button></div>
      <nav className="mt-8 px-3"><p className="sidebar-caption px-3">PLATFORM</p><div className="mt-3 space-y-1">{links.map(({ label, to, icon: Icon, end, badge }) => <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}><Icon size={17} strokeWidth={1.8} /><span className="flex-1">{label}</span>{badge && <span className="nav-badge">{badge}</span>}</NavLink>)}</div></nav>
      <div className="mt-8 px-3"><p className="sidebar-caption px-3">PREFERENCES</p><NavLink to="/dashboard/settings" className={({ isActive }) => `nav-link mt-3 ${isActive ? 'nav-link-active' : ''}`}><Settings size={17} strokeWidth={1.8} /><span>Settings</span></NavLink></div>
      <div className="mt-auto p-4"><div className="upgrade-card"><div className="flex items-center gap-2 text-xs font-semibold text-white"><Sparkles size={15} className="text-accent" />Intelligence, upgraded</div><p className="mt-2 text-[11px] leading-5 text-slate-400">Unlock deeper insights across every environment.</p><button className="mt-3 text-[11px] font-semibold text-accent">Explore features <span aria-hidden="true">→</span></button></div><button className="mt-3 flex w-full items-center gap-2 px-3 py-2 text-xs text-slate-500 hover:text-slate-300"><CircleHelp size={16} />Help center</button></div>
    </aside>
    <div className="dashboard-main"><header className="topbar"><div className="flex items-center gap-3"><button aria-label="Open navigation" className="icon-button lg:hidden" onClick={() => setMenuOpen(true)}><Menu size={19} /></button><div className="breadcrumb hidden sm:block"><span>Workspace</span><span className="breadcrumb-slash">/</span><span className="text-slate-200">Overview</span></div></div><div className="flex items-center gap-3"><GlobalSearch /><NotificationBell /><div className="relative"><button className="profile-trigger" onClick={() => setProfileOpen(!profileOpen)}><span className="avatar">{user?.name?.slice(0, 1).toUpperCase() || 'C'}</span><span className="hidden text-left md:block"><span className="block text-xs font-semibold text-slate-200">{user?.name || 'Cloud operator'}</span><span className="mt-0.5 block text-[10px] capitalize text-slate-500">{user?.role || 'user'}</span></span><ChevronDown size={14} className="hidden text-slate-500 sm:block" /></button>{profileOpen && <div className="profile-menu"><div className="mb-2 border-b border-white/[.06] pb-2"><div className="text-xs font-semibold text-slate-200">{user?.name}</div><div className="mt-1 text-[10px] text-slate-500">{user?.email}</div></div><button onClick={() => void handleLogout()}>Sign out</button></div>}</div></div></header><main className="dashboard-content"><Outlet /></main></div>
  </div>
}
