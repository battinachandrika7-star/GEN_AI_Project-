import type { Role } from './lib/auth'

export interface NavItem {
  id: string
  label: string
  icon: string
  roles: Role[]
}

export const NAV: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: '📊', roles: ['admin', 'analyst', 'guest'] },
  { id: 'console', label: 'Console', icon: '⚡', roles: ['admin', 'analyst', 'guest'] },
  { id: 'documents', label: 'Documents', icon: '📄', roles: ['admin', 'analyst', 'guest'] },
  { id: 'policies', label: 'Policies', icon: '⚙️', roles: ['admin', 'analyst'] },
  { id: 'audit', label: 'Audit log', icon: '🧾', roles: ['admin'] },
  { id: 'benchmark', label: 'Benchmark', icon: '🧪', roles: ['admin', 'analyst', 'guest'] },
]
