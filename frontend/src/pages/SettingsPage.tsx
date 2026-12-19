import { useEffect, useState, type FormEvent } from 'react'
import { KeyRound, Save, ShieldCheck, UserRound } from 'lucide-react'
import { Feedback, PageHeading, TextInput } from '../components/ModuleUI'
import { authErrorMessage, useAuth } from '../context/AuthContext'

export function SettingsPage() {
  const { user, updateProfile, changePassword } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => { setName(user?.name || ''); setEmail(user?.email || '') }, [user?.name, user?.email])

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setNotice('')
    setSavingProfile(true)
    try { await updateProfile(name, email); setNotice('Profile updated successfully.') }
    catch (reason) { setError(authErrorMessage(reason)) }
    finally { setSavingProfile(false) }
  }

  const savePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setNotice('')
    if (newPassword !== confirmPassword) { setError('The new passwords do not match.'); return }
    if (newPassword === currentPassword) { setError('Choose a new password different from your current password.'); return }
    setSavingPassword(true)
    try {
      await changePassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setNotice('Password changed. Your other active sessions have been revoked.')
    } catch (reason) { setError(authErrorMessage(reason)) }
    finally { setSavingPassword(false) }
  }

  return <div className="module-page">
    <PageHeading title="Settings" description="Manage your account profile and authentication." />
    {notice && <Feedback message={notice} onDismiss={() => setNotice('')} />}{error && <Feedback type="error" message={error} onDismiss={() => setError('')} />}
    <section className="module-card settings-card"><div className="settings-card-heading"><div className="settings-card-icon"><UserRound size={17} /></div><div><h2>Profile</h2><p>Update the name and email associated with your account.</p></div></div><form onSubmit={saveProfile} className="settings-form"><TextInput label="Full name" value={name} onChange={setName} required min={2} max={100} /><TextInput label="Email address" type="email" value={email} onChange={setEmail} required max={254} /><div className="settings-readonly"><span>Account role</span><strong className="capitalize">{user?.role || 'user'}</strong><span>Role changes are managed by a trusted administrator.</span></div><div className="settings-action"><button type="submit" disabled={savingProfile || name === user?.name && email === user?.email} className="solid-button">{savingProfile ? 'Saving…' : <><Save size={14} />Save profile</>}</button></div></form></section>
    <section className="module-card settings-card"><div className="settings-card-heading"><div className="settings-card-icon"><KeyRound size={17} /></div><div><h2>Change password</h2><p>Confirm your current password. Updating it revokes all other tokens.</p></div></div><form onSubmit={savePassword} className="settings-form"><TextInput label="Current password" type="password" value={currentPassword} onChange={setCurrentPassword} required min={1} max={128} /><TextInput label="New password" type="password" value={newPassword} onChange={setNewPassword} required min={12} max={128} placeholder="At least 12 characters" /><TextInput label="Confirm new password" type="password" value={confirmPassword} onChange={setConfirmPassword} required min={12} max={128} placeholder="Re-enter the new password" /><div className="settings-security-note"><ShieldCheck size={15} /><span>Password hashes are never returned to the client. A successful change invalidates previous sessions and returns a replacement session token.</span></div><div className="settings-action"><button type="submit" disabled={savingPassword} className="solid-button">{savingPassword ? 'Updating…' : 'Update password'}</button></div></form></section>
  </div>
}
