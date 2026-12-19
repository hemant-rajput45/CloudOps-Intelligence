import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { DashboardLayout } from './components/DashboardLayout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { InfrastructurePage } from './pages/InfrastructurePage'
import { CostsPage } from './pages/CostsPage'
import { ObservabilityPage } from './pages/ObservabilityPage'
import { SecurityPage } from './pages/SecurityPage'
import { SettingsPage } from './pages/SettingsPage'

export default function App() {
  return <BrowserRouter><AuthProvider><Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route element={<ProtectedRoute />}><Route path="/dashboard" element={<DashboardLayout />}><Route index element={<DashboardPage />} /><Route path="infrastructure" element={<InfrastructurePage />} /><Route path="costs" element={<CostsPage />} /><Route path="observability" element={<ObservabilityPage />} /><Route path="security" element={<SecurityPage />} /><Route path="settings" element={<SettingsPage />} /></Route></Route>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes></AuthProvider></BrowserRouter>
}
