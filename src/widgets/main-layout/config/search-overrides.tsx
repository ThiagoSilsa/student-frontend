type SearchOverride = {
  /** Chave i18n para descrição do item */
  description?: string
  /** Chave i18n da lista de termos extras para buscar (sinônimos, variações) */
  keywords?: string
}

/**
 * Mapa de enriquecimento dos itens da sidebar.
 * Use este mapa para adicionar descrições e keywords sem modificar o `sidebarItems`.
 * As keywords ficam no `pt.json` e no `en.json` do `main-layout`, uma lista por idioma.
 * A chave é o `label` (chave i18n) do item.
 *
 * Exemplo:
 * ```ts
 * 'sidebar.items.general': {
 *   description: 'sidebar.items.general-desc',
 *   keywords: 'sidebar.items.general-keywords',
 * }
 * ```
 */

export const searchOverrides: Record<string, SearchOverride> = {
  'sidebar.items.home': {
    description: 'sidebar.items.home-desc',
    keywords: 'sidebar.items.home-keywords',
  },
  'sidebar.items.questions': {
    description: 'sidebar.items.questions-desc',
    keywords: 'sidebar.items.questions-keywords',
  },
  'sidebar.items.notebooks': {
    description: 'sidebar.items.notebooks-desc',
    keywords: 'sidebar.items.notebooks-keywords',
  },
  'sidebar.items.mock-exams': {
    description: 'sidebar.items.mock-exams-desc',
    keywords: 'sidebar.items.mock-exams-keywords',
  },
  'sidebar.items.flashcards': {
    description: 'sidebar.items.flashcards-desc',
    keywords: 'sidebar.items.flashcards-keywords',
  },
  'sidebar.items.learn': {
    description: 'sidebar.items.learn-desc',
    keywords: 'sidebar.items.learn-keywords',
  },
  'sidebar.items.quiz': {
    description: 'sidebar.items.quiz-desc',
    keywords: 'sidebar.items.quiz-keywords',
  },
  'sidebar.items.performance': {
    description: 'sidebar.items.performance-desc',
    keywords: 'sidebar.items.performance-keywords',
  },
  'sidebar.items.ranking': {
    description: 'sidebar.items.ranking-desc',
    keywords: 'sidebar.items.ranking-keywords',
  },
  'sidebar.items.account': {
    description: 'sidebar.items.account-desc',
    keywords: 'sidebar.items.account-keywords',
  },
}
