import { useCallback, useDeferredValue, useEffect, useState, type FormEvent } from 'react'
import { Search, ShieldAlert, Trash2 } from 'lucide-react'
import { api } from '../services/api'
import { getErrorMessage, useAuth } from '../context/AuthContext'
import type { FindingSeverity, FindingStatus, PageResult, SecurityFinding } from '../types/cloud'
import { Dialog, EmptyState, Feedback, LoadingState, PageHeading, Pagination, SelectInput, StatusPill, TextInput } from '../components/ModuleUI'

const severities: FindingSeverity[] = ['low', 'medium', 'high', 'critical']
const statuses: FindingStatus[] = ['open', 'investigating', 'resolved', 'accepted']

export function SecurityPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const [records, setRecords] = useState<PageResult<SecurityFinding>>({ items: [], pagination: { page: 1, limit: 20, total: 0, pages: 0 } })
  const [search, setSearch] = useState('')
  const delayedSearch = useDeferredValue(search)
  const [severity, setSeverity] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState<SecurityFinding | null>(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title: '', severity: 'medium' as FindingSeverity, description: '', affectedResource: '' })

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get<{ data: PageResult<SecurityFinding> }>('/v1/security/findings', { params: { page, limit: 10, search: delayedSearch || undefined, severity: severity || undefined, status: status || undefined } })
      setRecords(data.data)
    } catch (reason) { setError(getErrorMessage(reason)) } finally { setLoading(false) }
  }, [page, delayedSearch, severity, status])

  useEffect(() => { void load() }, [load])
  useEffect(() => { setPage(1) }, [delayedSearch, severity, status])

  const createFinding = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    try {
      await api.post('/v1/security/findings', form)
      setDialogOpen(false)
      setForm({ title: '', severity: 'medium', description: '', affectedResource: '' })
      setNotice('Security finding reported.')
      await load()
    } catch (reason) { setError(getErrorMessage(reason)) } finally { setSaving(false) }
  }
  const updateStatus = async (finding: SecurityFinding, newStatus: string) => {
    try {
      await api.patch(`/v1/security/findings/${finding._id}/status`, { status: newStatus })
      setNotice(`Finding status updated to ${newStatus}.`)
      await load()
    } catch (reason) { setError(getErrorMessage(reason)) }
  }
  const remove = async () => {
    if (!deleting) return
    try { await api.delete(`/v1/security/findings/${deleting._id}`); setDeleting(null); setNotice('Security finding deleted.'); await load() }
    catch (reason) { setError(getErrorMessage(reason)); setDeleting(null) }
  }

  return <div className="module-page">
    <PageHeading title="Security" description="Record findings and track remediation in your workspace." action={<button className="solid-button" onClick={() => setDialogOpen(true)}><ShieldAlert size={15} />Report finding</button>} />
    <div className="module-info-banner"><ShieldAlert size={15} /><span>Security finding status changes and deletion require an <strong>admin role</strong>. You are signed in as <strong>{user?.role || 'user'}</strong>.</span></div>
    {notice && <Feedback message={notice} onDismiss={() => setNotice('')} />}{error && <Feedback type="error" message={error} onDismiss={() => setError('')} />}
    <section className="module-card"><div className="module-toolbar"><label className="module-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title or affected resource" /></label><SelectInput label="" value={severity} onChange={(value) => { setSeverity(value); setPage(1) }} placeholder="All severities" options={severities} /><SelectInput label="" value={status} onChange={(value) => { setStatus(value); setPage(1) }} placeholder="All statuses" options={statuses} /></div>
      {loading ? <LoadingState label="Loading security findings…" /> : records.items.length === 0 ? <EmptyState title="No security findings found" detail={search || severity || status ? 'Clear filters to view other findings.' : 'Report your first finding to create a remediation record.'} /> : <div className="module-table-wrap"><table className="module-table"><thead><tr><th>FINDING</th><th>SEVERITY</th><th>AFFECTED RESOURCE</th><th>STATUS</th><th>REPORTED</th>{isAdmin && <th aria-label="Actions" />}</tr></thead><tbody>{records.items.map((finding) => <tr key={finding._id}><td><div className="table-primary">{finding.title}</div><div className="table-secondary finding-description">{finding.description}</div></td><td><StatusPill value={finding.severity} /></td><td className="text-xs text-slate-300">{finding.affectedResource}</td><td>{isAdmin ? <select aria-label={`Update status for ${finding.title}`} className="status-select" value={finding.status} onChange={(event) => void updateStatus(finding, event.target.value)}>{statuses.map((value) => <option key={value} value={value}>{value}</option>)}</select> : <StatusPill value={finding.status} />}</td><td className="whitespace-nowrap text-[11px] text-slate-500">{new Date(finding.createdAt).toLocaleDateString()}</td>{isAdmin && <td><div className="row-actions"><button aria-label={`Delete ${finding.title}`} onClick={() => setDeleting(finding)}><Trash2 size={14} /></button></div></td>}</tr>)}</tbody></table></div>}
      {!loading && records.pagination.total > 0 && <Pagination page={records.pagination.page} pages={records.pagination.pages} total={records.pagination.total} onPage={setPage} />}
    </section>
    {dialogOpen && <Dialog title="Report security finding" description="Add the finding to your workspace for review." onClose={() => setDialogOpen(false)} onSubmit={createFinding} busy={saving} submitLabel="Create finding"><div className="module-form-grid"><TextInput label="Title" value={form.title} onChange={(value) => setForm((current) => ({ ...current, title: value }))} required placeholder="Public storage access" /><SelectInput label="Severity" value={form.severity} onChange={(value) => setForm((current) => ({ ...current, severity: value as FindingSeverity }))} options={severities} /><TextInput label="Affected resource" value={form.affectedResource} onChange={(value) => setForm((current) => ({ ...current, affectedResource: value }))} required placeholder="assets-prod" /><label className="module-field module-field-full"><span>Description</span><textarea className="form-input module-textarea" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} required maxLength={4000} rows={4} placeholder="Describe the risk and impact…" /></label></div></Dialog>}
    {deleting && <Dialog title="Delete security finding?" description={deleting.title} onClose={() => setDeleting(null)} onSubmit={(event) => { event.preventDefault(); void remove() }} submitLabel="Delete finding" danger><p className="text-sm text-slate-400">This action is restricted to admins and cannot be undone.</p></Dialog>}
  </div>
}
