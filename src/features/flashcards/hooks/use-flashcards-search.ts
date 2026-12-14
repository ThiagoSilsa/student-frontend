// Router
import { getRouteApi } from '@tanstack/react-router'

const route = getRouteApi('/_private/flashcards')

/**
 * A sessão no endereço (regras de Flashcards, §5.1): sem sessão, o baralho.
 *
 * @returns O modo da sessão e o assunto.
 */
export function useFlashcardsSearch() {
  const search = route.useSearch()
  return { study: search.study, topicId: search.topicId ?? null }
}
