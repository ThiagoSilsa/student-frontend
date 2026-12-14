/**
 * Catálogo das contas demo (ADR 0001 do CRM, §1).
 *
 * Duas contas fixas com a senha única `demo@2026`: o aluno, que entra na área do
 * aluno, e a equipe, com todas as permissões do backoffice. O login é 100%
 * local e toda requisição da sessão é respondida pelo router de mocks.
 *
 * Mora em `shared/mocks` porque as contas alimentam a detecção de sessão (usada
 * pelo `BaseController`) e o login local; não pertence a nenhuma feature.
 */

// Constants
import { ALL_STAFF_PERMISSIONS } from '#/shared/constants/staff-permissions.constant'

// Types
import type { AuthRole, AuthUser } from '#/shared/types/auth.types'

/** Perfis de demonstração disponíveis. */
export type DemoAccountProfile = 'student' | 'staff'

/** Senha fixa de todas as contas demo. */
export const DEMO_PASSWORD = 'demo@2026'

/** Domínio dos e-mails demo. */
export const DEMO_EMAIL_DOMAIN = 'demo.techlithy.com'

/** Uma conta demo. */
export interface DemoAccount {
  profile: DemoAccountProfile
  id: string
  email: string
  name: string
  role: AuthRole
  permissionCodes: string[]
}

/** As contas demo: o aluno e a equipe. */
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    profile: 'student',
    id: 'demo-student',
    email: `aluno@${DEMO_EMAIL_DOMAIN}`,
    name: 'Lucas Demo',
    role: 'STUDENT',
    permissionCodes: [],
  },
  {
    profile: 'staff',
    id: 'demo-staff',
    email: `equipe@${DEMO_EMAIL_DOMAIN}`,
    name: 'Equipe Demo',
    role: 'STAFF',
    permissionCodes: [...ALL_STAFF_PERMISSIONS],
  },
]

/** Normaliza um e-mail para comparação de conta demo. */
function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

/** Indica se o e-mail pertence a uma conta demo. */
export function isDemoEmail(email: string | null | undefined): boolean {
  if (!email) return false
  const normalized = normalizeEmail(email)
  return DEMO_ACCOUNTS.some((account) => account.email === normalized)
}

/** Encontra a conta demo pelo e-mail digitado. */
export function findDemoAccountByEmail(email: string | null | undefined): DemoAccount | null {
  if (!email) return null
  const normalized = normalizeEmail(email)
  return DEMO_ACCOUNTS.find((account) => account.email === normalized) ?? null
}

/** Monta o `AuthUser` de uma conta demo. */
export function demoUserFromAccount(account: DemoAccount): AuthUser {
  return {
    id: account.id,
    email: account.email,
    name: account.name,
    role: account.role,
    permissionCodes: [...account.permissionCodes],
  }
}

/**
 * Nomes fictícios das outras pessoas do mundo demo (colegas no ranking,
 * autores de comentários), usados por `mockPerson`. Fictícios de propósito:
 * nenhum dado pessoal real (regras de acesso e contas, §4.1).
 */
export const DEMO_PEOPLE = [
  'Ana Souza',
  'Bruno Lima',
  'Carla Dias',
  'Diego Martins',
  'Fernanda Rocha',
  'Gustavo Alves',
  'Helena Castro',
  'Igor Nunes',
  'Juliana Reis',
  'Larissa Moraes',
  'Marcos Pereira',
  'Natália Gomes',
  'Otávio Ribeiro',
  'Patrícia Freitas',
  'Rafael Teixeira',
  'Sabrina Lopes',
  'Tatiane Barbosa',
  'Vinícius Cardoso',
  'Yasmin Carvalho',
  'André Mendes',
  'Beatriz Pinto',
  'Caio Araújo',
  'Daniela Fernandes',
  'Eduardo Monteiro',
  'Fabiana Correia',
  'Gabriel Duarte',
  'Isabela Vieira',
  'João Pedro Silva',
  'Kátia Moreira',
  'Leonardo Batista',
] as const
