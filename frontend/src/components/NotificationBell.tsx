import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Bell, CheckCheck, LoaderCircle, Trash2, X } from 'lucide-react'
import { getErrorMessage } from '../context/AuthContext'
import { api } from '../services/api'

type ModuleName = 'Infrastructure' | 'Cost Management' | 'Observability' | 'Security'
type NotificationItem = {
  _id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'critical' | 'success'
  sourceModule: ModuleName
  relatedRecordId?: string
  isRead: boolean
  createdAt: string
}
type NotificationPayload<T> = { data: T }

const destination: Record<ModuleName, string> = {
  Infrastructure: '/dashboard/infrastructure',
  'Cost Management': '/dashboard/costs',
  Observability: '/dashboard/observability',
  Security: '/dashboard/security',
}

function relativeTime(value: string) {
  const elapsed = Math.max(0, Date.now() - new Date(value).getTime())
  const minutes = Math.floor(elapsed / 60_000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(value))
}

export function NotificationBell() {
  const navigate = useNavigate()
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')

  async function loadNotifications() {
    setLoading(true)
    setError('')
    try {
      const [list, count] = await Promise.all([
        api.get<NotificationPayload<{ items: NotificationItem[] }>>('/v1/notifications?limit=10&page=1'),
        api.get<NotificationPayload<{ unreadCount: number }>>('/v1/notifications/unread-count'),
      ])
      setItems(list.data.data.items)
      setUnreadCount(count.data.data.unreadCount)
    } catch (reason) {
      setError(getErrorMessage(reason))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    const refreshUnreadCount = () => {
      api.get<NotificationPayload<{ unreadCount: number }>>('/v1/notifications/unread-count')
        .then(({ data }) => { if (active) setUnreadCount(data.data.unreadCount) })
        .catch(() => undefined)
    }
    refreshUnreadCount()
    const interval = window.setInterval(refreshUnreadCount, 60_000)
    window.addEventListener('focus', refreshUnreadCount)
    return () => {
      active = false
      window.clearInterval(interval)
      window.removeEventListener('focus', refreshUnreadCount)
    }
  }, [])

  useEffect(() => {
    if (open) void loadNotifications()
  }, [open])

  useEffect(() => {
    if (!open) return
    const handlePointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  async function openNotification(item: NotificationItem) {
    setActionError('')
    if (!item.isRead) {
      try {
        await api.patch(`/v1/notifications/${item._id}/read`)
        setItems((current) => current.map((entry) => entry._id === item._id ? { ...entry, isRead: true } : entry))
        setUnreadCount((current) => Math.max(0, current - 1))
      } catch (reason) {
        setActionError(getErrorMessage(reason))
        return
      }
    }
    setOpen(false)
    navigate(destination[item.sourceModule])
  }

  async function markAllRead() {
    setActionError('')
    try {
      await api.patch('/v1/notifications/read-all')
      setItems((current) => current.map((item) => ({ ...item, isRead: true })))
      setUnreadCount(0)
    } catch (reason) {
      setActionError(getErrorMessage(reason))
    }
  }

  async function removeNotification(id: string) {
    setActionError('')
    const item = items.find((entry) => entry._id === id)
    try {
      await api.delete(`/v1/notifications/${id}`)
      setItems((current) => current.filter((entry) => entry._id !== id))
      if (item && !item.isRead) setUnreadCount((current) => Math.max(0, current - 1))
    } catch (reason) {
      setActionError(getErrorMessage(reason))
    }
  }

  return <div className="notification-root" ref={rootRef}>
    <button aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} aria-expanded={open} className="icon-button notification-button" onClick={() => setOpen((value) => !value)}>
      <Bell size={17} />{unreadCount > 0 && <span className="notification-count">{unreadCount > 99 ? '99+' : unreadCount}</span>}
    </button>
    {open && <section className="notification-panel" role="dialog" aria-label="Notifications" aria-modal="false">
      <header className="notification-panel-header"><div><h2>Notifications</h2><p>{unreadCount} unread</p></div><div className="notification-panel-actions">{unreadCount > 0 && <button aria-label="Mark all as read" title="Mark all as read" onClick={() => void markAllRead()}><CheckCheck size={15} /></button>}<button aria-label="Close notifications" onClick={() => setOpen(false)}><X size={16} /></button></div></header>
      {actionError && <div className="notification-error"><AlertCircle size={14} />{actionError}</div>}
      {loading ? <div className="notification-state"><LoaderCircle size={16} className="notification-spin" />Loading notifications…</div>
        : error ? <div className="notification-state notification-error-state"><AlertCircle size={16} /><span>{error}</span><button onClick={() => void loadNotifications()}>Retry</button></div>
          : items.length === 0 ? <div className="notification-state">You’re all caught up.</div>
            : <div className="notification-list">{items.map((item) => <article key={item._id} className={`notification-item notification-${item.type} ${item.isRead ? '' : 'notification-unread'}`}>
              <button className="notification-item-open" onClick={() => void openNotification(item)}>
                <span className="notification-type-mark" aria-hidden="true" />
                <span className="notification-copy"><span className="notification-title">{item.title}</span><span className="notification-message">{item.message}</span><span className="notification-meta">{item.sourceModule}<span>·</span>{relativeTime(item.createdAt)}</span></span>
              </button>
              <button className="notification-delete" aria-label={`Delete ${item.title}`} title="Delete notification" onClick={() => void removeNotification(item._id)}><Trash2 size={14} /></button>
            </article>)}</div>}
      {!loading && !error && items.length > 0 && <footer className="notification-panel-footer">Showing the 10 most recent notifications</footer>}
    </section>}
  </div>
}
