import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowUpRight, LoaderCircle, Search, X } from 'lucide-react'
import { getErrorMessage } from '../context/AuthContext'
import { api } from '../services/api'

type SearchModule = 'infrastructure' | 'costs' | 'observability' | 'security'
interface SearchResult {
  id: string
  module: SearchModule
  title: string
  details: string
}

const moduleNames: Record<SearchModule, string> = {
  infrastructure: 'Infrastructure',
  costs: 'Cost management',
  observability: 'Observability',
  security: 'Security',
}
const moduleRoutes: Record<SearchModule, string> = {
  infrastructure: '/dashboard/infrastructure',
  costs: '/dashboard/costs',
  observability: '/dashboard/observability',
  security: '/dashboard/security',
}

export function GlobalSearch() {
  const navigate = useNavigate()
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const requestSequence = useRef(0)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const term = query.trim()
    const sequence = ++requestSequence.current
    if (!term) {
      setResults([])
      setLoading(false)
      setError('')
      setActiveIndex(-1)
      return
    }

    const controller = new AbortController()
    setOpen(true)
    setLoading(true)
    setError('')
    const timeout = window.setTimeout(async () => {
      try {
        const response = await api.get<{ data: SearchResult[] }>('/v1/search', {
          params: { q: term },
          signal: controller.signal,
        })
        if (sequence === requestSequence.current) setResults(response.data.data)
      } catch (reason) {
        if (!controller.signal.aborted && sequence === requestSequence.current) setError(getErrorMessage(reason))
      } finally {
        if (sequence === requestSequence.current && !controller.signal.aborted) setLoading(false)
      }
    }, 300)

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [query])

  useEffect(() => {
    const onShortcut = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      }
    }
    const onOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onShortcut)
    document.addEventListener('mousedown', onOutsideClick)
    return () => {
      window.removeEventListener('keydown', onShortcut)
      document.removeEventListener('mousedown', onOutsideClick)
    }
  }, [])

  const clearSearch = () => {
    setQuery('')
    setResults([])
    setError('')
    setActiveIndex(-1)
    setOpen(false)
    inputRef.current?.focus()
  }

  const chooseResult = (result: SearchResult) => {
    setOpen(false)
    setQuery('')
    setActiveIndex(-1)
    navigate(moduleRoutes[result.module])
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false)
      setActiveIndex(-1)
      return
    }
    if (event.key === 'ArrowDown' && results.length) {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((current) => (current + 1) % results.length)
    } else if (event.key === 'ArrowUp' && results.length) {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((current) => (current <= 0 ? results.length - 1 : current - 1))
    } else if (event.key === 'Enter' && open && results.length) {
      event.preventDefault()
      chooseResult(results[activeIndex < 0 ? 0 : activeIndex])
    }
  }

  const showPanel = open && Boolean(query.trim())

  return <div className="global-search-root" ref={rootRef}>
    <div className="global-search-field">
      <Search size={15} aria-hidden="true" />
      <input
        ref={inputRef}
        role="combobox"
        aria-label="Search cloud operations records"
        aria-autocomplete="list"
        aria-expanded={showPanel}
        aria-controls="global-search-results"
        aria-activedescendant={activeIndex >= 0 ? `global-search-option-${activeIndex}` : undefined}
        value={query}
        onChange={(event) => { setQuery(event.target.value); setResults([]); setActiveIndex(-1); setOpen(true) }}
        onFocus={() => { if (query.trim()) setOpen(true) }}
        onKeyDown={onKeyDown}
        placeholder="Search records..."
        autoComplete="off"
      />
      {query ? <button type="button" className="global-search-clear" aria-label="Clear search" onClick={clearSearch}><X size={14} /></button> : <kbd className="global-search-shortcut">Ctrl+K</kbd>}
    </div>
    {showPanel && <div className="global-search-panel" id="global-search-results" role="listbox" aria-label="Global search results" aria-busy={loading}>
      {loading && <div className="global-search-state"><LoaderCircle size={15} className="animate-spin" />Searching your records...</div>}
      {!loading && error && <div className="global-search-state global-search-error"><AlertCircle size={15} />{error}</div>}
      {!loading && !error && results.length === 0 && <div className="global-search-state">No matching records found.</div>}
      {!loading && !error && results.map((result, index) => <button
        type="button"
        role="option"
        aria-selected={activeIndex === index}
        id={`global-search-option-${index}`}
        key={`${result.module}-${result.id}`}
        className={`global-search-result ${activeIndex === index ? 'global-search-result-active' : ''}`}
        onMouseEnter={() => setActiveIndex(index)}
        onClick={() => chooseResult(result)}
      >
        <span className="global-search-result-copy"><span className="global-search-result-title">{result.title}</span><span className="global-search-result-details">{result.details}</span></span>
        <span className="global-search-result-module">{moduleNames[result.module]}</span>
        <ArrowUpRight size={14} className="global-search-result-arrow" />
      </button>)}
      <div className="global-search-hint">Arrow keys to navigate <span>|</span> Enter to open <span>|</span> Escape to close</div>
    </div>}
  </div>
}
