import { useCallback, useEffect, useState, useDeferredValue, type FormEvent } from 'react'
import { Activity, Cpu, HardDrive, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { api } from '../services/api'
import { getErrorMessage } from '../context/AuthContext'
import type { Environment, InfrastructureResource, PageResult, Provider } from '../types/cloud'
import { Dialog, EmptyState, Feedback, LoadingState, PageHeading, Pagination, SelectInput, StatusPill, TextInput } from '../components/ModuleUI'

type ResourceForm = Omit<InfrastructureResource, '_id' | 'updatedAt' | 'monitoringSource'>
const emptyForm: ResourceForm = { name: '', type: '', provider: 'AWS', region: '', environment: 'production', status: 'healthy', cpuUsage: 0, memoryUsage: 0 }
const environments: Environment[] = ['production', 'staging', 'development', 'test']
const providers: Provider[] = ['AWS', 'Azure', 'Google Cloud', 'Other']

export function InfrastructurePage() {
  const [result, setResult] = useState<PageResult<InfrastructureResource>>({ items: [], pagination: { page: 1, limit: 20, total: 0, pages: 0 } })
  const [search, setSearch] = useState('')
  const delayedSearch = useDeferredValue(search)
  const [environment, setEnvironment] = useState('')
  const [provider, setProvider] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState<InfrastructureResource | null>(null)
  const [deleting, setDeleting] = useState<InfrastructureResource | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<ResourceForm>(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get<{ data: PageResult<InfrastructureResource> }>('/v1/infrastructure', { params: { page, limit: 10, search: delayedSearch || undefined, environment: environment || undefined, provider: provider || undefined, status: status || undefined } })
      setResult(data.data)
    } catch (reason) { setError(getErrorMessage(reason)) } finally { setLoading(false) }
  }, [page, delayedSearch, environment, provider, status])

  useEffect(() => { void load() }, [load])
  useEffect(() => { setPage(1) }, [delayedSearch, environment, provider, status])

  const startCreate = () => { setEditing(null); setForm(emptyForm); setDialogOpen(true); setNotice('') }
  const startEdit = (item: InfrastructureResource) => {
    setEditing(item)
    setDialogOpen(true)
    setForm({ name: item.name, type: item.type, provider: item.provider, region: item.region, environment: item.environment, status: item.status, cpuUsage: item.cpuUsage, memoryUsage: item.memoryUsage })
    setNotice('')
  }
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    try {
      if (editing) await api.patch(`/v1/infrastructure/${editing._id}`, form)
      else await api.post('/v1/infrastructure', form)
      setEditing(null)
      setDialogOpen(false)
      setNotice(editing ? 'Infrastructure resource updated.' : 'Infrastructure resource created.')
      await load()
    } catch (reason) { setError(getErrorMessage(reason)) } finally { setSaving(false) }
  }
  const remove = async () => {
    if (!deleting) return
    try {
      await api.delete(`/v1/infrastructure/${deleting._id}`)
      setDeleting(null)
      setNotice('Infrastructure resource deleted.')
      await load()
    } catch (reason) { setError(getErrorMessage(reason)); setDeleting(null) }
  }
  const updateField = <K extends keyof ResourceForm>(key: K, value: ResourceForm[K]) => setForm((current) => ({ ...current, [key]: value }))

  return <div className="module-page">
    <PageHeading title="Infrastructure" description="Track resources across providers and environments." action={<button className="solid-button" onClick={startCreate}><Plus size={15} />Add resource</button>} />
    <div className="module-info-banner"><Activity size={15} /><span>CPU and memory values are <strong>simulated monitoring values</strong> for this MVP and are not live provider telemetry.</span></div>
    {notice && <Feedback message={notice} onDismiss={() => setNotice('')} />}{error && <Feedback type="error" message={error} onDismiss={() => setError('')} />}
    <section className="module-card">
      <div className="module-toolbar"><label className="module-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, type, or region" /></label><SelectInput label="" value={environment} onChange={setEnvironment} placeholder="All environments" options={environments} /><SelectInput label="" value={provider} onChange={setProvider} placeholder="All providers" options={providers} /><SelectInput label="" value={status} onChange={setStatus} placeholder="All statuses" options={['healthy', 'attention', 'degraded', 'offline']} /></div>
      {loading ? <LoadingState label="Loading infrastructure…" /> : result.items.length === 0 ? <EmptyState title="No infrastructure resources found" detail={search || environment || provider || status ? 'Try clearing one or more filters.' : 'Add your first resource to start tracking your cloud inventory.'} /> : <div className="module-table-wrap"><table className="module-table"><thead><tr><th>RESOURCE</th><th>PROVIDER / REGION</th><th>ENVIRONMENT</th><th>STATUS</th><th>SIMULATED USAGE</th><th aria-label="Actions" /></tr></thead><tbody>{result.items.map((item) => <tr key={item._id}><td><div className="table-primary">{item.name}</div><div className="table-secondary">{item.type}</div></td><td><div className="table-primary">{item.provider}</div><div className="table-secondary">{item.region}</div></td><td><span className="capitalize text-xs text-slate-300">{item.environment}</span></td><td><StatusPill value={item.status} /></td><td><div className="usage-pair"><span><Cpu size={12} />{item.cpuUsage}%</span><span><HardDrive size={12} />{item.memoryUsage}%</span></div></td><td><div className="row-actions"><button aria-label={`Edit ${item.name}`} title="Edit resource" onClick={() => startEdit(item)}><Pencil size={14} /></button><button aria-label={`Delete ${item.name}`} title="Delete resource" onClick={() => setDeleting(item)}><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div>}
      {!loading && result.pagination.total > 0 && <Pagination page={result.pagination.page} pages={result.pagination.pages} total={result.pagination.total} onPage={setPage} />}
    </section>
    {dialogOpen && <Dialog title={editing ? 'Edit resource' : 'Add infrastructure resource'} description="Keep inventory details current for your team." onClose={() => { setEditing(null); setDialogOpen(false); setForm(emptyForm) }} onSubmit={submit} busy={saving} submitLabel={editing ? 'Save resource' : 'Create resource'}>
      <div className="module-form-grid"><TextInput label="Resource name" value={form.name} onChange={(value) => updateField('name', value)} required placeholder="payments-api-prod" /><TextInput label="Resource type" value={form.type} onChange={(value) => updateField('type', value)} required placeholder="Compute instance" /><SelectInput label="Provider" value={form.provider} onChange={(value) => updateField('provider', value as Provider)} options={providers} /><TextInput label="Region" value={form.region} onChange={(value) => updateField('region', value)} required placeholder="us-east-1" /><SelectInput label="Environment" value={form.environment} onChange={(value) => updateField('environment', value as Environment)} options={environments} /><SelectInput label="Status" value={form.status} onChange={(value) => updateField('status', value as ResourceForm['status'])} options={['healthy', 'attention', 'degraded', 'offline']} /><TextInput label="CPU usage · simulated %" type="number" min={0} max={100} value={form.cpuUsage} onChange={(value) => updateField('cpuUsage', Number(value))} /><TextInput label="Memory usage · simulated %" type="number" min={0} max={100} value={form.memoryUsage} onChange={(value) => updateField('memoryUsage', Number(value))} /></div>
    </Dialog>}
    {deleting && <Dialog title="Delete resource?" description={`${deleting.name} will be permanently removed from your inventory.`} onClose={() => setDeleting(null)} onSubmit={(event) => { event.preventDefault(); void remove() }} submitLabel="Delete resource" danger><p className="text-sm text-slate-400">This action cannot be undone.</p></Dialog>}
  </div>
}
