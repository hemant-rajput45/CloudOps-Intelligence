import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout'
import { Button } from '../components/Button'
import { FormField } from '../components/FormField'
import { useAuth, authErrorMessage } from '../context/AuthContext'

export function LoginPage() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (user) return <Navigate to="/dashboard" replace />

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await signIn(email, password)
      const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/dashboard'
      navigate(destination, { replace: true })
    } catch (reason) {
      setError(authErrorMessage(reason))
    } finally {
      setBusy(false)
    }
  }

  return <AuthLayout eyebrow="Welcome back" title="Sign in to your account" subtitle="Your cloud operations cockpit is ready when you are." footer={<>New to CloudOps? <Link to="/register" className="font-semibold text-accent hover:text-white">Create an account</Link></>}>
    <form onSubmit={submit} className="space-y-5">
      <FormField label="Work email" name="email" type="email" placeholder="you@company.com" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      <div className="space-y-2.5"><div className="flex items-center justify-between"><label htmlFor="password" className="text-[13px] font-semibold text-slate-300">Password</label><button type="button" className="text-[11px] font-medium text-slate-500 hover:text-accent">Forgot password?</button></div><div className="relative"><input id="password" className="form-input pr-12" name="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 hover:text-slate-300">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div>
      {error && <p role="alert" className="form-error">{error}</p>}
      <div className="flex items-center gap-2 pt-1"><input id="remember" type="checkbox" className="checkbox" /><label htmlFor="remember" className="text-xs text-slate-400">Keep me signed in</label></div>
      <Button type="submit" busy={busy} className="w-full">Sign in <ArrowRight size={16} /></Button>
    </form>
    <div className="my-6 flex items-center gap-3 text-[10px] uppercase tracking-[.18em] text-slate-600"><span className="h-px flex-1 bg-white/[.07]" />Secure access<span className="h-px flex-1 bg-white/[.07]" /></div>
    <div className="rounded-xl border border-white/[.06] bg-white/[.025] px-4 py-3 text-center text-[11px] text-slate-500">Protected with enterprise-grade authentication</div>
  </AuthLayout>
}
