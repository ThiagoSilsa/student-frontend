import type { ReactNode } from 'react'

import type { AuthRole, AuthUser } from '#/shared/types/auth.types'
import type { CourseContentCounts, StudentCourse } from '#/shared/types/student-profile.types'

export type SidebarGroup = {
  /** Chave i18n para o cabeçalho do grupo */
  label: string
  /** Itens dentro do grupo */
  items: SidebarItem[]
}

export type SidebarItem = {
  label: string
  icon: React.ElementType
  tooltipLabel?: string
  path?: string
  /**
   * Caminhos que pertencem a este item além do próprio `path`, para o menu
   * recolhível nascer aberto na página certa quando o endereço dela não desce
   * de `path`.
   */
  matchPaths?: string[]
  permissions?: string[]
  /** As permissões que o item precisa todas (`AccessRequirements.allPermissions`). */
  allPermissions?: string[]
  roles?: AuthRole[]
  /**
   * Componente renderizado à direita do rótulo, encostado na borda do botão.
   * Só em item folha: no item que abre, a borda direita é do chevron. É um
   * componente, e não um número, porque cada contador busca o próprio dado.
   */
  badge?: React.ElementType
  children?: SidebarItem[]
  /** Subgrupos com cabeçalho. Quando presente, substitui `children` na renderização. */
  groups?: SidebarGroup[]
  /**
   * O conteúdo do curso que o item precisa: sem nenhum item desse tipo no
   * curso ativo, o item some do menu e da busca (regras de cursos e recorte, §5.8).
   */
  requiresContent?: keyof CourseContentCounts
}

export type SidebarFooterSectionProps = {
  open: boolean
  user: AuthUser | null
  onLogout: () => void
  onToggleSidebar: () => void
}

export type SidebarHeaderProps = {
  state: 'expanded' | 'collapsed' | string
  /** O rótulo abaixo da marca; sem ele, o do produto (`common.app.product`). */
  product?: string
  /** Para onde o clique no logo leva; sem ele, o Início do aluno. */
  homePath?: string
  /**
   * O que vai abaixo da marca: na área do aluno, o seletor de curso; no
   * backoffice, nada.
   */
  selector?: ReactNode
}

export type SidebarCourseSelectorProps = {
  /** Os cursos do aluno, na ordem em que ele entrou neles. */
  courses: StudentCourse[]
  activeCourseId: string
  isSwitching: boolean
  onSwitch: (courseId: string) => void
  onAddCourse: () => void
}

export type user = AuthUser | null
