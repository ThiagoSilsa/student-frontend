import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import { withRouteAccess } from './route-access'

// Constants
import { STAFF_PERMISSIONS } from '#/shared/constants/staff-permissions.constant'

// Types
import type { AuthUser } from '#/shared/types/auth.types'

const auth = vi.hoisted(() => ({ user: null as AuthUser | null, isReady: true }))

vi.mock('#/app/providers/auth-provider', () => ({
  useAuth: () => ({ isReady: auth.isReady, user: auth.user }),
}))
vi.mock('#/shared/components', () => ({ AuthBlock: () => <p>sem-acesso</p> }))

const Page = withRouteAccess({ permissions: [STAFF_PERMISSIONS.CONTENT] }, () => <p>pagina</p>)

function staff(permissionCodes: string[]): AuthUser {
  return { id: 's1', email: 'e@exemplo.com', name: 'E', role: 'STAFF', permissionCodes }
}

describe('withRouteAccess', () => {
  beforeEach(() => {
    auth.isReady = true
    auth.user = null
  })

  it('com a permissão, abre a página', () => {
    auth.user = staff([STAFF_PERMISSIONS.CONTENT])
    render(<Page />)
    expect(screen.getByText('pagina')).toBeDefined()
  })

  it('a administração abre qualquer página', () => {
    auth.user = staff([STAFF_PERMISSIONS.ADMIN])
    render(<Page />)
    expect(screen.getByText('pagina')).toBeDefined()
  })

  it('sem a permissão, mostra o bloco de sem acesso', () => {
    auth.user = staff([STAFF_PERMISSIONS.MODERATION])
    render(<Page />)
    expect(screen.getByText('sem-acesso')).toBeDefined()
  })

  it('não mostra nada antes de a sessão ser lida', () => {
    auth.isReady = false
    const { container } = render(<Page />)
    expect(container.textContent).toBe('')
  })
})
