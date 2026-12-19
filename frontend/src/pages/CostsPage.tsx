import { useCallback, useEffect, useDeferredValue, useState, type FormEvent } from 'react'
import { BarChart3, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { api } from '../services/api'
import { getErrorMessage } from '../context/AuthContext'
import type { CostRecord, CostSummary, Environment, PageResult, Provider } from '../types/cloud'
import { Dialog, EmptyState, Feedback, LoadingState, PageHeading, Pagination, SelectInput, TextInput } from '../components/ModuleUI'

type CostForm = Omit<CostRecord, '_id'>
const today = new Date().toISOString().slice(0, 10)
const blank: CostForm = { service: '', provider: 'AWS', amount: 0, currency: 'USD', billingDate: today, environment: 'production' }
const environments: Environment[] = ['production', 'staging', 'development', 'test']
const providers: Provider[] = ['AWS', 'Azure', 'Google Cloud', 'Other']

export function CostsPage() {
  const [records, setRecords] = useState<PageResult<CostRecord>>({ items: [], pagination: { page: 1, limit: 20, total: 0, pages: 0 } })
  const [summary, setSummary] = useState<CostSummary>({ totals: [], byService: [] })
  const [search, setSearch] = useState('')
  const delayedSearch = useDeferredValue(search)
  const [currency, setCurrency] = useState('')
  const [environment, setEnvironment] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<CostRecord | null>(null)
  const [deleting, setDeleting] = useState<CostRecord | null>(null)
  const [form, setForm] = useState<CostForm>(blank)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [recordResponse, summaryResponse] = await Promise.all([
        api.get<{ data: PageResult<CostRecord> }>('/v1/costs', { params: { page, limit: 10, search: delayedSearch || undefined, currency: currency || undefined, environment: environment || undefined } }),
        api.get<{ data: CostSummary }>('/v1/costs/summary', { params: { search: delayedSearch || undefined, currency: currency || undefined, environment: environment || undefined } })
      ])
      setRecords(recordResponse.data.data)
      setSummary(summaryResponse.data.data)
    } catch (reason) { setError(getErrorMessage(reason)) } finally { setLoading(false) }
  }, [page, delayedSearch, currency, environment])

  useEffect(() => { void load() }, [load])
  useEffect(() => { setPage(1) }, [delayedSearch, currency, environment])

  const openCreate = () => { setEditing(null); setForm({ ...blank, billingDate: new Date().toISOString().slice(0, 10) }); setDialogOpen(true); setNotice('') }
  const openEdit = (record: CostRecord) => {
    setEditing(record)
    setForm({ service: record.service, provider: record.provider, amount: record.amount, currency: record.currency, billingDate: record.billingDate.slice(0, 10), environment: record.environment })
    setDialogOpen(true)
    setNotice('')
  }
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    try {
      if (editing) await api.patch(`/v1/costs/${editing._id}`, form)
      else await api.post('/v1/costs', form)
      setDialogOpen(false)
      setNotice(editing ? 'Cost record updated.' : 'Cost record saved.')
      await load()
    } catch (reason) { setError(getErrorMessage(reason)) } finally { setSaving(false) }
  }
  const remove = async () => {
    if (!deleting) return
    try { await api.delete(`/v1/costs/${deleting._id}`); setDeleting(null); setNotice('Cost record deleted.'); await load() }
    catch (reason) { setError(getErrorMessage(reason)); setDeleting(null) }
  }
  const setValue = <K extends keyof CostForm>(key: K, value: CostForm[K]) => setForm((current) => ({ ...current, [key]: value }))
  const currencies = [...new Set(summary.totals.map((item) => item._id.currency))]
  const chartCurrency = currency || currencies[0] || 'USD'
  const currentTotal = summary.totals.filter((item) => item._id.currency === chartCurrency).reduce((sum, item) => sum + item.total, 0)
  const currentRecordCount = summary.totals.filter((item) => item._id.currency === chartCurrency).reduce((sum, item) => sum + item.records, 0)
  const chartRows = summary.byService.filter((item) => item._id.currency === chartCurrency)
  const chartMax = Math.max(...chartRows.map((item) => item.total), 1)
  const formatMoney = (amount: number, code: string) => new Intl.NumberFormat(undefined, { style: 'currency', currency: code, maximumFractionDigits: 2 }).format(amount)

  return <div className="module-page">
    <PageHeading title="Cost management" description="Manage billing records and understand your stored spend." action={<button className="solid-button" onClick={openCreate}><Plus size={15} />Add cost record</button>} />
    {notice && <Feedback message={notice} onDismiss={() => setNotice('')} />}{error && <Feedback type="error" message={error} onDismiss={() => setError('')} />}
    <div className="cost-overview-grid"><section className="cost-total-card"><div className="cost-overline">STORED TOTAL · {chartCurrency} <span className="stored-badge">MONGODB</span></div><div className="cost-total-value">{formatMoney(currentTotal, chartCurrency)}</div><p>{currentRecordCount} matching {currentRecordCount === 1 ? 'record' : 'records'} · grouped by currency</p></section><section className="module-card chart-card"><div className="card-heading-row"><div><div className="card-heading">Cost by service</div><div className="table-secondary">Summed from saved billing records matching the filters</div></div><BarChart3 size={17} className="text-accent" /></div>{chartRows.length === 0 ? <EmptyState title="No saved costs yet" detail="Add billing records to see a service breakdown." /> : <div className="cost-chart-list">{chartRows.map((item) => <div key={`${item._id.service}-${item._id.currency}`} className="cost-chart-row"><div className="flex justify-between gap-3"><span className="truncate text-xs text-slate-300">{item._id.service}</span><span className="text-xs font-semibold text-slate-200">{formatMoney(item.total, item._id.currency)}</span></div><div className="cost-bar-track"><div className="cost-bar-fill" style={{ width: `${Math.max(item.total / chartMax * 100, 2)}%` }} /></div></div>)}</div>}</section></div>
    <section className="module-card"><div className="module-toolbar"><label className="module-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search service, provider, environment" /></label><SelectInput label="" value={currency} onChange={setCurrency} placeholder="All currencies" options={currencies} /><SelectInput label="" value={environment} onChange={setEnvironment} placeholder="All environments" options={environments} /></div>
      {loading ? <LoadingState label="Loading billing records…" /> : records.items.length === 0 ? <EmptyState title="No billing records found" detail={search || currency || environment ? 'Clear filters or add another record.' : 'Create a billing record to begin a real stored cost breakdown.'} /> : <div className="module-table-wrap"><table className="module-table"><thead><tr><th>SERVICE</th><th>PROVIDER</th><th>AMOUNT</th><th>BILLING DATE</th><th>ENVIRONMENT</th><th aria-label="Actions" /></tr></thead><tbody>{records.items.map((record) => <tr key={record._id}><td><div className="table-primary">{record.service}</div></td><td><span className="text-xs text-slate-300">{record.provider}</span></td><td><span className="text-xs font-semibold text-slate-200">{formatMoney(record.amount, record.currency)}</span></td><td><span className="text-xs text-slate-400">{new Date(record.billingDate).toLocaleDateString()}</span></td><td><span className="capitalize text-xs text-slate-300">{record.environment}</span></td><td><div className="row-actions"><button aria-label={`Edit ${record.service}`} onClick={() => openEdit(record)}><Pencil size={14} /></button><button aria-label={`Delete ${record.service}`} onClick={() => setDeleting(record)}><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div>}
      {!loading && records.pagination.total > 0 && <Pagination page={records.pagination.page} pages={records.pagination.pages} total={records.pagination.total} onPage={setPage} />}
    </section>
    {dialogOpen && <Dialog title={editing ? 'Edit billing record' : 'Add billing record'} description="Amounts are stored exactly as entered; currencies are never combined." onClose={() => setDialogOpen(false)} onSubmit={submit} busy={saving} submitLabel={editing ? 'Save record' : 'Create record'}><div className="module-form-grid"><TextInput label="Service" value={form.service} onChange={(value) => setValue('service', value)} required placeholder="Compute" /><SelectInput label="Provider" value={form.provider} onChange={(value) => setValue('provider', value as Provider)} options={providers} /><TextInput label="Amount" type="number" min={0} value={form.amount} onChange={(value) => setValue('amount', Number(value))} required /><TextInput label="Currency (ISO 4217)" value={form.currency} onChange={(value) => setValue('currency', value.toUpperCase())} required maxLength={3} pattern="[A-Za-z]{3}" placeholder="USD" /><TextInput label="Billing date" type="date" value={form.billingDate} onChange={(value) => setValue('billingDate', value)} required /><SelectInput label="Environment" value={form.environment} onChange={(value) => setValue('environment', value as Environment)} options={environments} /></div></Dialog>}
    {deleting && <Dialog title="Delete billing record?" description={`${deleting.service} · ${formatMoney(deleting.amount, deleting.currency)}`} onClose={() => setDeleting(null)} onSubmit={(event) => { event.preventDefault(); void remove() }} submitLabel="Delete record" danger><p className="text-sm text-slate-400">This record will be permanently removed from saved cost totals.</p></Dialog>}
  </div>
}
