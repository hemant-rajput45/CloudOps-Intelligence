import { Cloud } from 'lucide-react'

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="brand-mark"><Cloud size={20} strokeWidth={2.2} /></div>
      {!compact && <div className="leading-tight"><div className="font-display text-sm font-extrabold tracking-wide text-white">CLOUDOPS</div><div className="mt-1 text-[9px] font-bold tracking-[.25em] text-slate-500">INTELLIGENCE</div></div>}
    </div>
  )
}
