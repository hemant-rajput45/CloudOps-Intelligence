import type { FormEvent, ReactNode } from 'react'
import { AlertCircle, Check, ChevronLeft, ChevronRight, LoaderCircle, X } from 'lucide-react'

export function PageHeading({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="module-heading"><div><div className="module-kicker">CLOUDOPS INTELLIGENCE</div><h1 className="module-title">{title}</h1><p className="module-description">{description}</p></div>{action}</div>
}

export function Feedback({ message, type = 'success', onDismiss }: { message: string; type?: 'success' | 'error'; onDismiss?: () => void }) {
  const Icon = type === 'success' ? Check : AlertCircle
  return <div role={type === 'error' ? 'alert' : 'status'} className={`module-feedback ${type === 'error' ? 'module-feedback-error' : 'module-feedback-success'}`}><Icon size={15} /><span>{message}</span>{onDismiss && <button aria-label="Dismiss message" className="ml-auto opacity-70 hover:opacity-100" onClick={onDismiss}><X size={14} /></button>}</div>
}

export function LoadingState({ label = 'Loading records…' }: { label?: string }) {
  return <div className="module-state"><LoaderCircle className="animate-spin text-accent" size={22} /><span>{label}</span></div>
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="module-state"><div className="empty-title">{title}</div><div>{detail}</div></div>
}

export function Dialog({ title, description, onClose, children, onSubmit, busy = false, submitLabel = 'Save changes', danger = false }: {
  title: string; description?: string; onClose: () => void; children: ReactNode; onSubmit: (event: FormEvent<HTMLFormElement>) => void; busy?: boolean; submitLabel?: string; danger?: boolean
}) {
  return <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><form className="dialog-panel" onSubmit={onSubmit} role="dialog" aria-modal="true" aria-label={title}><div className="dialog-heading"><div><h2>{title}</h2>{description && <p>{description}</p>}</div><button type="button" aria-label="Close dialog" className="icon-button" onClick={onClose}><X size={18} /></button></div><div className="dialog-content">{children}</div><div className="dialog-footer"><button type="button" className="outline-button" onClick={onClose}>Cancel</button><button type="submit" disabled={busy} className={danger ? 'danger-button' : 'solid-button'}>{busy && <LoaderCircle size={14} className="animate-spin" />}{submitLabel}</button></div></form></div>
}

export function Pagination({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (page: number) => void }) {
  return <div className="module-pagination"><span>{total} {total === 1 ? 'record' : 'records'}</span><div><button aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft size={15} /></button><span>Page {page} of {Math.max(pages, 1)}</span><button aria-label="Next page" disabled={page >= pages} onClick={() => onPage(page + 1)}><ChevronRight size={15} /></button></div></div>
}

export function StatusPill({ value }: { value: string }) {
  return <span className={`status-pill status-${value.toLowerCase().replaceAll(' ', '-')}`}>{value.replaceAll('_', ' ')}</span>
}

export function TextInput({ label, value, onChange, type = 'text', required = false, min, max, maxLength, pattern, placeholder }: { label: string; value: string | number; onChange: (value: string) => void; type?: string; required?: boolean; min?: string | number; max?: string | number; maxLength?: number; pattern?: string; placeholder?: string }) {
  return <label className="module-field"><span>{label}</span><input className="form-input" type={type} value={value} onChange={(event) => onChange(event.target.value)} required={required} min={min} max={max} maxLength={maxLength} pattern={pattern} placeholder={placeholder} /></label>
}

export function SelectInput({ label, value, onChange, options, placeholder }: { label: string; value: string; onChange: (value: string) => void; options: string[]; placeholder?: string }) {
  return <label className="module-field"><span>{label}</span><select className="form-input" value={value} onChange={(event) => onChange(event.target.value)}><option value="">{placeholder || 'Select an option'}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
}
