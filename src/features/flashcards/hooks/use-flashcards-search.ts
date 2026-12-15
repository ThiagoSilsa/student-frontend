// Router
import { getRouteApi } from '@tanstack/react-router'

const route = getRouteApi('/_private/flashcards')

/**
 * A sessão no endereço (regras de Flashcards, §5.1): sem sessão, o baralho,
 * com o assunto e as disciplinas abertas (§2.4).
 *
 * @returns O modo da sessão, o assunto, as disciplinas abertas e como trocá-las.
 */
export function useFlashcardsSearch() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  return {
    study: search.study,
    topicId: search.topicId ?? null,
    open: search.open,
    /** Grava as disciplinas abertas, sem empilhar no histórico. */
    setOpen: (open: string[]) =>
      void navigate({ search: (current) => ({ ...current, open }), replace: true }),
  }
}
