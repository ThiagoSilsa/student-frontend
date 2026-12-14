// Utils
import { foldForComparison } from '#/shared/utils/normalize'

// Types
import type { SectionMenuGroup, SectionMenuItem } from '../types/section-menu.types'

/**
 * Recorta o menu pela busca, sem distinguir acento nem caixa.
 *
 * Quando a busca bate no nome do grupo, o grupo vem inteiro: quem procura
 * "privacidade" quer os itens de lá, cujos nomes não repetem a palavra. O item
 * bate pelo rótulo ou por uma das palavras de `keywords`. Grupo sem item que
 * bata some.
 *
 * @param groups O menu inteiro.
 * @param query O que a pessoa digitou.
 * @returns Os grupos com os itens que batem; o menu inteiro com a busca vazia.
 */
export function filterSectionMenu<TItem extends SectionMenuItem>(
  groups: SectionMenuGroup<TItem>[],
  query: string,
): SectionMenuGroup<TItem>[] {
  const needle = foldForComparison(query)
  if (!needle) return groups

  return groups
    .map((group) =>
      foldForComparison(group.label).includes(needle)
        ? group
        : {
            ...group,
            items: group.items.filter((item) =>
              [item.label, item.keywords ?? ''].some((text) =>
                foldForComparison(text).includes(needle),
              ),
            ),
          },
    )
    .filter((group) => group.items.length > 0)
}

/**
 * O grupo e o item abertos, para a trilha "Grupo / Item".
 *
 * @param groups O menu inteiro.
 * @param activeKey A chave do item aberto.
 * @returns O grupo e o item; os dois ausentes se a chave não está no menu.
 */
export function findActiveSection<TItem extends SectionMenuItem>(
  groups: SectionMenuGroup<TItem>[],
  activeKey: string,
): { group?: SectionMenuGroup<TItem>; item?: TItem } {
  for (const group of groups) {
    const item = group.items.find((entry) => entry.key === activeKey)
    if (item) return { group, item }
  }
  return {}
}

/**
 * Monta um menu a partir dos grupos de uma tela, só com as seções que a pessoa
 * vê. Grupo que fica sem item some, e a ordem é a dos grupos.
 *
 * @param groups Grupos da tela, cada um com as seções na ordem do menu.
 * @param available Seções que a pessoa pode ver.
 * @param toItem Rótulo e ícone de cada seção.
 * @param groupLabel Rótulo de cada grupo.
 * @returns Os grupos do menu.
 */
export function buildSectionMenu<TSection extends string, TGroup extends string>(
  groups: Record<TGroup, readonly TSection[]>,
  available: readonly TSection[],
  toItem: (section: TSection) => Omit<SectionMenuItem, 'key'>,
  groupLabel: (group: TGroup) => string,
): (SectionMenuGroup<SectionMenuItem & { key: TSection }> & { key: TGroup })[] {
  return (Object.keys(groups) as TGroup[])
    .map((group) => ({
      key: group,
      label: groupLabel(group),
      items: groups[group]
        .filter((section) => available.includes(section))
        .map((section) => ({ ...toItem(section), key: section })),
    }))
    .filter((group) => group.items.length > 0)
}

/**
 * O nome do item para o leitor de tela, quando ele mostra mais que o rótulo:
 * a contagem e o aviso entre parênteses, como o seletor do celular escreve.
 *
 * @param item O item do menu.
 * @returns "Filas (3) (crítico)"; sem contagem nem aviso, `undefined`, e o
 *   botão fica com o próprio texto.
 */
export function sectionMenuItemName(item: SectionMenuItem): string | undefined {
  if (item.count === undefined && !item.status) return undefined

  return [
    item.label,
    item.count === undefined ? null : `(${item.count})`,
    item.status ? `(${item.status.label})` : null,
  ]
    .filter(Boolean)
    .join(' ')
}
