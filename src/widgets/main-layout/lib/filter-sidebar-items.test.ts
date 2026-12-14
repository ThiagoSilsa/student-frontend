import { describe, expect, it, vi } from 'vitest'
import { filterSidebarItems } from './filter-sidebar-items'

import type { SidebarItem } from '../types/sidebar.type'
import type { AuthUser } from '#/shared/types/auth.types'

// Mock do canAccess
vi.mock('#/shared/lib/auth-access', () => ({
  canAccess: vi.fn(
    (user: AuthUser | null, requirements: { permissions?: string[]; roles?: string[] }) => {
      const permissions = requirements.permissions ?? []
      const roles = requirements.roles ?? []

      if (permissions.length === 0 && roles.length === 0) return true
      if (!user) return false

      if (roles.length > 0) return roles.includes(user.role)

      if (permissions.length === 0) return false

      return permissions.some((perm) => user.permissionCodes?.includes(perm))
    },
  ),
}))

// ---------------------------------------------------------------------------
// filterSidebarItems
// ---------------------------------------------------------------------------
describe('filterSidebarItems', () => {
  const user: AuthUser = {
    id: '1',
    email: 'user@co.com',
    name: 'User',
    role: 'STAFF',
    permissionCodes: ['unit:read', 'pipeline:read'],
  }

  const UnitIcon = () => null
  const SettingsIcon = () => null
  const UserIcon = () => null

  it('should return empty array when items is empty', () => {
    const result = filterSidebarItems([], user)
    expect(result).toEqual([])
  })

  it('should return all items when user has no required permissions or roles', () => {
    const items: SidebarItem[] = [{ label: 'units', icon: UnitIcon }]

    const result = filterSidebarItems(items, user)
    expect(result).toHaveLength(1)
    expect(result[0].label).toBe('units')
  })

  it('should include item when user has required permission', () => {
    const items: SidebarItem[] = [{ label: 'units', icon: UnitIcon, permissions: ['unit:read'] }]

    const result = filterSidebarItems(items, user)
    expect(result).toHaveLength(1)
    expect(result[0].label).toBe('units')
  })

  it('should include item when user has required role', () => {
    const items: SidebarItem[] = [{ label: 'admin', icon: SettingsIcon, roles: ['STAFF'] }]

    const result = filterSidebarItems(items, user)
    expect(result).toHaveLength(1)
    expect(result[0].label).toBe('admin')
  })

  it('should exclude item when user does not have required permission', () => {
    const items: SidebarItem[] = [{ label: 'users', icon: UserIcon, permissions: ['user:read'] }]

    const result = filterSidebarItems(items, user)
    expect(result).toHaveLength(0)
  })

  it('should exclude item when user does not have required role', () => {
    const items: SidebarItem[] = [{ label: 'super', icon: SettingsIcon, roles: ['STUDENT'] }]

    const result = filterSidebarItems(items, user)
    expect(result).toHaveLength(0)
  })

  it('should include parent item when at least one child is accessible', () => {
    const items: SidebarItem[] = [
      {
        label: 'management',
        icon: SettingsIcon,
        children: [
          { label: 'units', icon: UnitIcon, permissions: ['unit:read'] },
          { label: 'users', icon: UserIcon, permissions: ['user:read'] },
        ],
      },
    ]

    const result = filterSidebarItems(items, user)
    expect(result).toHaveLength(1)
    expect(result[0].label).toBe('management')
    expect(result[0].children).toHaveLength(1)
    expect(result[0].children![0].label).toBe('units')
  })

  it('should exclude parent item when it requires permission and no children are accessible', () => {
    const items: SidebarItem[] = [
      {
        label: 'management',
        icon: SettingsIcon,
        permissions: ['user:read'],
        children: [{ label: 'users', icon: UserIcon, permissions: ['user:read'] }],
      },
    ]

    const result = filterSidebarItems(items, user)
    expect(result).toHaveLength(0)
  })

  it('should include parent item when it has direct access regardless of children', () => {
    const items: SidebarItem[] = [
      {
        label: 'management',
        icon: SettingsIcon,
        permissions: ['unit:read'],
        children: [{ label: 'users', icon: UserIcon, permissions: ['user:read'] }],
      },
    ]

    const result = filterSidebarItems(items, user)
    expect(result).toHaveLength(1)
    expect(result[0].label).toBe('management')
    // children should still be filtered
    expect(result[0].children).toHaveLength(0)
  })

  it('should filter groups and keep only those with accessible items', () => {
    const items: SidebarItem[] = [
      {
        label: 'settings',
        icon: SettingsIcon,
        groups: [
          {
            label: 'general',
            items: [{ label: 'units', icon: UnitIcon, permissions: ['unit:read'] }],
          },
          {
            label: 'advanced',
            items: [{ label: 'users', icon: UserIcon, permissions: ['user:read'] }],
          },
        ],
      },
    ]

    const result = filterSidebarItems(items, user)
    expect(result).toHaveLength(1)
    expect(result[0].groups).toHaveLength(1)
    expect(result[0].groups![0].label).toBe('general')
  })

  it('should remove groups when parent requires permission and no items are accessible', () => {
    const items: SidebarItem[] = [
      {
        label: 'settings',
        icon: SettingsIcon,
        permissions: ['user:read'],
        groups: [
          {
            label: 'advanced',
            items: [{ label: 'users', icon: UserIcon, permissions: ['user:read'] }],
          },
        ],
      },
    ]

    const result = filterSidebarItems(items, user)
    expect(result).toHaveLength(0)
  })

  it('should return empty array when user is null and items require permissions', () => {
    const items: SidebarItem[] = [{ label: 'units', icon: UnitIcon, permissions: ['unit:read'] }]

    const result = filterSidebarItems(items, null)
    expect(result).toHaveLength(0)
  })

  it('should handle nested children recursively', () => {
    const items: SidebarItem[] = [
      {
        label: 'level1',
        icon: SettingsIcon,
        children: [
          {
            label: 'level2',
            icon: SettingsIcon,
            children: [{ label: 'units', icon: UnitIcon, permissions: ['unit:read'] }],
          },
        ],
      },
    ]

    const result = filterSidebarItems(items, user)
    expect(result).toHaveLength(1)
    expect(result[0].children).toHaveLength(1)
    expect(result[0].children![0].children).toHaveLength(1)
    expect(result[0].children![0].children![0].label).toBe('units')
  })
})
