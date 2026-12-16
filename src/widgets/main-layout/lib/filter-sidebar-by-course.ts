// Types
import type { SidebarItem } from '../types/sidebar.type'
import type { CourseContentCounts } from '#/shared/types/student-profile.types'

/**
 * Tira do menu os itens cujo conteúdo o curso ativo não tem: o Quiz some num
 * curso sem quiz (regras de cursos e recorte, §5.8). A busca do menu usa a
 * mesma lista, então o item some dela também.
 *
 * Sem as contagens, nada sai: sem curso, o Quiz fica no menu e a página
 * mostra o estado de escolher curso (§5.12 e §5.17; D65), e com o curso ainda
 * carregando o menu não pisca vazio antes de ele chegar.
 *
 * @param items - Os itens, já filtrados pelo acesso.
 * @param counts - O tamanho do conteúdo do curso ativo, ou `null`.
 * @returns Os itens que o curso mostra.
 */
export function filterSidebarItemsByCourse(
  items: SidebarItem[],
  counts: CourseContentCounts | null,
): SidebarItem[] {
  if (!counts) return items
  return items
    .filter((item) => !item.requiresContent || counts[item.requiresContent] > 0)
    .map((item) =>
      item.children
        ? { ...item, children: filterSidebarItemsByCourse(item.children, counts) }
        : item,
    )
}
