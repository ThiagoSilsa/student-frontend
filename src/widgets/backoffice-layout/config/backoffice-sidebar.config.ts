// Icons
import {
  BookMarked,
  Flag,
  GraduationCap,
  Layers,
  LayoutDashboard,
  ShieldCheck,
  Target,
  UsersRound,
} from 'lucide-react'

// Constants
import { STAFF_PERMISSIONS } from '#/shared/constants/staff-permissions.constant'

// Types
import type { BackofficeSidebarItem } from '../types/backoffice-sidebar.types'

/** O endereço do painel, a página inicial do backoffice. */
export const BACKOFFICE_HOME_PATH = '/backoffice'

/**
 * Os itens da barra do backoffice (plano/PRODUTO.md, seção 5), com as
 * permissões de cada um (regras de acesso e contas, §3.1).
 */
export const BACKOFFICE_SIDEBAR_ITEMS: readonly BackofficeSidebarItem[] = [
  { key: 'dashboard', path: BACKOFFICE_HOME_PATH, icon: LayoutDashboard },
  {
    key: 'goals',
    path: '/backoffice/goals',
    icon: Target,
    permissions: [STAFF_PERMISSIONS.SALES],
  },
  {
    key: 'courses',
    path: '/backoffice/courses',
    icon: GraduationCap,
    permissions: [STAFF_PERMISSIONS.CONTENT],
  },
  {
    key: 'content',
    path: '/backoffice/content',
    icon: Layers,
    permissions: [STAFF_PERMISSIONS.CONTENT],
  },
  {
    key: 'reports',
    path: '/backoffice/reports',
    icon: Flag,
    permissions: [STAFF_PERMISSIONS.MODERATION],
  },
  {
    key: 'moderation',
    path: '/backoffice/moderation',
    icon: ShieldCheck,
    permissions: [STAFF_PERMISSIONS.MODERATION],
  },
  {
    key: 'students',
    path: '/backoffice/students',
    icon: BookMarked,
    permissions: [STAFF_PERMISSIONS.SALES],
  },
  {
    key: 'team',
    path: '/backoffice/team',
    icon: UsersRound,
    permissions: [STAFF_PERMISSIONS.ADMIN],
  },
]
