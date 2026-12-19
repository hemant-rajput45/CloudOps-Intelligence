import type { ReactNode } from 'react'
import { Activity, ArrowUpRight, ShieldCheck, Zap } from 'lucide-react'
import { Brand } from './Brand'

export function AuthLayout({ children, eyebrow, title, subtitle, footer }: { children: ReactNode; eyebrow: string; title: string; subtitle: string; footer: ReactNode }) {
  return <main className="auth-shell">
    <section className="auth-story hidden lg:flex">
      <div className="absolute inset-0 auth-grid" />
      <div className="relative z-10 flex h-full w-full flex-col p-12 xl:p-16">
        <Brand />
        <div className="my-auto max-w-xl pb-16">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/[.07] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-emerald-200"><span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#8ce5bd]" />YOUR CLOUD, IN FOCUS</div>
          <h1 className="font-display text-5xl font-bold leading-[1.12] tracking-[-.04em] text-white xl:text-6xl">Make every cloud decision <span className="text-accent">count.</span></h1>
          <p className="mt-6 max-w-md text-base leading-7 text-slate-400">A clearer view of your infrastructure, spend, and operations — all in one place.</p>
          <div className="mt-12 grid max-w-lg grid-cols-3 gap-3">
            {[{ icon: Activity, value: '99.98%', label: 'uptime' }, { icon: Zap, value: '−24%', label: 'cloud spend' }, { icon: ShieldCheck, value: '24 / 7', label: 'visibility' }].map((item) => <div key={item.label} className="story-stat"><item.icon size={16} className="mb-5 text-accent" /><div className="font-display text-lg font-bold text-white">{item.value}</div><div className="mt-1 text-[11px] text-slate-500">{item.label}</div></div>)}
          </div>
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-600"><span>© 2025 CloudOps Intelligence</span><span className="flex items-center gap-1.5">Built for clear skies <ArrowUpRight size={13} /></span></div>
      </div>
    </section>
    <section className="auth-form-side">
      <div className="mb-12 flex items-center justify-between lg:hidden"><Brand /><span className="text-xs text-slate-500">Cloud operations, clearly.</span></div>
      <div className="w-full max-w-[410px]">
        <div className="mb-8"><p className="mb-3 text-[11px] font-bold uppercase tracking-[.22em] text-accent">{eyebrow}</p><h2 className="font-display text-[32px] font-bold tracking-[-.04em] text-white">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{subtitle}</p></div>
        {children}
        <div className="mt-7 text-center text-[13px] text-slate-500">{footer}</div>
        <div className="mt-12 flex items-center justify-center gap-2 text-[11px] text-slate-600"><ShieldCheck size={14} className="text-slate-500" />Encrypted and secure</div>
      </div>
    </section>
  </main>
}
