import type { Role } from './lib/auth'

export interface NavItem {
  id: string
  label: string
  icon: string
  roles: Role[]
}

export const NAV: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: '📊', roles: ['admin', 'analyst', 'guest'] },
]
