import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { AlertTriangle, FilePlus2, Search } from 'lucide-react'
import { api } from '../services/api'
import { getErrorMessage } from '../context/AuthContext'
import type { ApplicationLog, LogSeverity, PageResult } from '../types/cloud'
import { Dialog, EmptyState, Feedback, LoadingState, PageHeading, Pagination, SelectInput, StatusPill, TextInput } from '../components/ModuleUI'

interface LogCounts { counts: Record<LogSeverity, number>; total: number }
const severities: LogSeverity[] = ['debug', 'info', 'warning', 'error', 'critical']

export function ObservabilityPage() {
  const [records, setRecords] = useState<PageResult<ApplicationLog>>({ items: [], pagination: { page: 1, limit: 20, total: 0, pages: 0 } })
  const [counts, setCounts] = useState<LogCounts>({ counts: { debug: 0, info: 0, warning: 0, error: 0, critical: 0 }, total: 0 })
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [severity, setSeverity] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ service: '', severity: 'info' as LogSeverity, message: '' })
  const requestSequence = useRef(0)

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 250)
    return () => window.clearTimeout(timeout)
  }, [search])

  const load = useCallback(async () => {
    const sequence = ++requestSequence.current
    setLoading(true)
    setError('')
    try {
      const [listResponse, countResponse] = await Promise.all([
        api.get<{ data: PageResult<ApplicationLog> }>('/v1/logs', { params: { page, limit: 15, search: debouncedSearch || undefined, severity: severity || undefined } }),
        api.get<{ data: LogCounts }>('/v1/logs/counts')
      ])
      if (sequence !== requestSequence.current) return
      setRecords(listResponse.data.data)
      setCounts(countResponse.data.data)
    } catch (reason) {
      if (sequence === requestSequence.current) setError(getErrorMessage(reason))
    } finally {
      if (sequence === requestSequence.current) setLoading(false)
    }
  }, [page, debouncedSearch, severity])

  useEffect(() => { void load() }, [load])

  const selectSeverity = (value: string) => {
    setSeverity(value)
    setPage(1)
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    try {
      await api.post('/v1/logs', form)
      setDialogOpen(false)
      setForm({ service: '', severity: 'info', message: '' })
      setNotice('Application log record created.')
      await load()
    } catch (reason) { setError(getErrorMessage(reason)) } finally { setSaving(false) }
  }

  return <div className="module-page">
    <PageHeading title="Observability" description="Search and inspect application events recorded in your workspace." action={<button className="solid-button" onClick={() => setDialogOpen(true)}><FilePlus2 size={15} />Add log record</button>} />
    {notice && <Feedback message={notice} onDismiss={() => setNotice('')} />}{error && <Feedback type="error" message={error} onDismiss={() => setError('')} />}
    <div className="severity-grid">{severities.map((level) => <button key={level} onClick={() => selectSeverity(severity === level ? '' : level)} className={`severity-tile ${severity === level ? 'severity-selected' : ''}`}><div className="flex items-center gap-2"><span className={`severity-dot severity-dot-${level}`} /><span className="capitalize text-[11px] text-slate-400">{level}</span></div><div className="mt-2 font-display text-xl font-bold text-white">{counts.counts[level] || 0}</div></button>)}</div>
    <section className="module-card"><div className="module-toolbar"><label className="module-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search service or message" /></label><SelectInput label="" value={severity} onChange={selectSeverity} placeholder="All severities" options={severities} /></div>
      {loading ? <LoadingState label="Loading application logs…" /> : records.items.length === 0 ? <EmptyState title="No application logs found" detail={search || severity ? 'Try broadening your search or severity filter.' : 'Create a log record or connect an application log source.'} /> : <div className="module-table-wrap"><table className="module-table"><thead><tr><th>TIME</th><th>SEVERITY</th><th>SERVICE</th><th>MESSAGE</th></tr></thead><tbody>{records.items.map((record) => <tr key={record._id}><td className="whitespace-nowrap text-[11px] text-slate-500">{new Date(record.timestamp).toLocaleString()}</td><td><StatusPill value={record.severity} /></td><td className="text-xs text-slate-300">{record.service}</td><td><div className="log-message">{record.message}</div></td></tr>)}</tbody></table></div>}
      {!loading && records.pagination.total > 0 && <Pagination page={records.pagination.page} pages={records.pagination.pages} total={records.pagination.total} onPage={setPage} />}
      <div className="module-footnote"><AlertTriangle size={13} />These records are manually entered through this MVP; automatic log ingestion is not configured.</div>
    </section>
    {dialogOpen && <Dialog title="Create application log" description="Add a log event to the stored observability stream." onClose={() => setDialogOpen(false)} onSubmit={submit} busy={saving} submitLabel="Save log record"><div className="module-form-grid"><TextInput label="Service" value={form.service} onChange={(value) => setForm((current) => ({ ...current, service: value }))} required placeholder="api-gateway" /><SelectInput label="Severity" value={form.severity} onChange={(value) => setForm((current) => ({ ...current, severity: value as LogSeverity }))} options={severities} /><label className="module-field module-field-full"><span>Message</span><textarea className="form-input module-textarea" value={form.message} onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))} required maxLength={4000} rows={4} placeholder="Describe the event…" /></label></div></Dialog>}
  </div>
}
