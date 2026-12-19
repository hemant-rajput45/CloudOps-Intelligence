import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout'
import { Button } from '../components/Button'
import { FormField } from '../components/FormField'
import { authErrorMessage, useAuth } from '../context/AuthContext'

export function RegisterPage() {
  const { user, signUp } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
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
      await signUp(name, email, password)
      navigate('/dashboard', { replace: true })
    } catch (reason) {
      setError(authErrorMessage(reason))
    } finally {
      setBusy(false)
    }
  }

  return <AuthLayout eyebrow="Get started" title="Create your account" subtitle="Bring your cloud operations into sharper focus." footer={<>Already have an account? <Link to="/login" className="font-semibold text-accent hover:text-white">Sign in</Link></>}>
    <form onSubmit={submit} className="space-y-4">
      <FormField label="Full name" name="name" type="text" placeholder="Alex Morgan" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={100} required />
      <FormField label="Work email" name="email" type="email" placeholder="you@company.com" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      <div className="space-y-2.5"><label htmlFor="password" className="text-[13px] font-semibold text-slate-300">Password</label><div className="relative mt-2.5"><input id="password" className="form-input pr-12" name="password" type={showPassword ? 'text' : 'password'} placeholder="At least 12 characters" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={12} maxLength={128} required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 hover:text-slate-300">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div><p className="text-[10px] leading-4 text-slate-500">Use 12 or more characters. A unique passphrase works well.</p></div>
      {error && <p role="alert" className="form-error">{error}</p>}
      <label className="flex items-start gap-2.5 pt-1 text-[11px] leading-5 text-slate-500"><input type="checkbox" className="checkbox mt-1" required /><span>I agree to the <a href="#terms" className="text-slate-300 hover:text-accent">Terms of Service</a> and <a href="#privacy" className="text-slate-300 hover:text-accent">Privacy Policy</a>.</span></label>
      <Button type="submit" busy={busy} className="mt-2 w-full">Create account <ArrowRight size={16} /></Button>
    </form>
  </AuthLayout>
}
