// Types
import type { TFunction } from 'i18next'
import type { SearchablePage, SearchResult } from '../types/search.type'

// Utils
import { foldForComparison } from '#/shared/utils/normalize'

/**
 * Traduz a chave de uma lista de termos. A chave que falta no idioma volta como
 * texto, e não como lista, e aí não há termo para comparar.
 */
function translateList(key: string, t: TFunction): string[] {
  const list: unknown = t(key, { returnObjects: true })

  return Array.isArray(list) ? list.filter((term) => typeof term === 'string') : []
}

/**
 * Busca páginas no índice flat por relevância textual.
 * A busca ignora maiúsculas e acentos ("configuracoes" acha "Configurações") e
 * opera sobre os labels traduzidos via i18n.
 *
 * Scoring:
 * - Match no label traduzido: 10pts
 * - Match na descrição traduzida: 5pts
 * - Match em keywords traduzidas: 3pts
 * - Match em breadcrumb: 2pts
 *
 * @param query - Termo digitado pelo usuário
 * @param index - Índice flat de páginas (gerado por buildSearchIndex)
 * @param t - Função de tradução do i18next (ex: useTranslation('mainLayout').t)
 * @returns Array de resultados ordenados por relevância (decrescente)
 */
export function searchPages(query: string, index: SearchablePage[], t: TFunction): SearchResult[] {
  const normalizedQuery = foldForComparison(query)

  if (!normalizedQuery) {
    return []
  }

  return index
    .map((item) => {
      // Versões com casing original para exibição
      const translatedLabel = t(item.label)
      const translatedBreadcrumb = item.breadcrumb.map((b) => t(b))
      const translatedDescription = item.description ? t(item.description) : undefined
      const translatedKeywords = item.keywords ? translateList(item.keywords, t) : []

      // Versões sem acento e em caixa baixa, só para a comparação
      const normalizedLabel = foldForComparison(translatedLabel)
      const normalizedBreadcrumb = translatedBreadcrumb.map(foldForComparison)
      const normalizedDescription =
        translatedDescription && foldForComparison(translatedDescription)
      const normalizedKeywords = translatedKeywords.map(foldForComparison)

      let score = 0

      // Match no label (maior peso)
      if (normalizedLabel.includes(normalizedQuery)) {
        score += 10
      }

      // Match na descrição
      if (normalizedDescription?.includes(normalizedQuery)) {
        score += 5
      }

      // Match em keywords
      for (const keyword of normalizedKeywords) {
        if (keyword.includes(normalizedQuery)) {
          score += 3
        }
      }

      // Match em breadcrumbs
      for (const bc of normalizedBreadcrumb) {
        if (bc.includes(normalizedQuery)) {
          score += 2
        }
      }

      return {
        ...item,
        translatedLabel,
        translatedBreadcrumb,
        translatedDescription,
        score,
      }
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      // Descendente por score
      if (b.score !== a.score) return b.score - a.score
      // Desempate: ordem alfabética do label
      return a.translatedLabel.localeCompare(b.translatedLabel)
    })
}
