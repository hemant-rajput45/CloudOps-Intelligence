export type Provider = 'AWS' | 'Azure' | 'Google Cloud' | 'Other'
export type Environment = 'production' | 'staging' | 'development' | 'test'

export interface PageResult<T> {
  items: T[]
  pagination: { page: number; limit: number; total: number; pages: number }
}

export interface InfrastructureResource {
  _id: string
  name: string
  type: string
  provider: Provider
  region: string
  environment: Environment
  status: 'healthy' | 'attention' | 'degraded' | 'offline'
  cpuUsage: number
  memoryUsage: number
  monitoringSource: 'simulated'
  updatedAt: string
}

export interface CostRecord {
  _id: string
  service: string
  provider: Provider
  amount: number
  currency: string
  billingDate: string
  environment: Environment
}

export type LogSeverity = 'debug' | 'info' | 'warning' | 'error' | 'critical'
export interface ApplicationLog {
  _id: string
  service: string
  severity: LogSeverity
  message: string
  timestamp: string
}

export type FindingSeverity = 'low' | 'medium' | 'high' | 'critical'
export type FindingStatus = 'open' | 'investigating' | 'resolved' | 'accepted'
export interface SecurityFinding {
  _id: string
  title: string
  severity: FindingSeverity
  description: string
  status: FindingStatus
  affectedResource: string
  createdAt: string
}

export interface CostSummary {
  totals: { _id: { currency: string; provider: string }; total: number; records: number }[]
  byService: { _id: { service: string; currency: string }; total: number; records: number }[]
}
