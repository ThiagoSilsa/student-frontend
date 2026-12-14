import { createFileRoute } from '@tanstack/react-router'

// Components
import { UnderConstructionPage } from '#/shared/components'

/** Os filtros que outras telas já mandam para Questões pelo endereço. */
type QuestionsSearch = {
  /** O assunto, vindo de "Continuar de onde parou" no Início (regras do Início, §4). */
  topicId?: string
}

/** Página em construção: a fase que a constrói troca o componente e amplia os filtros. */
export const Route = createFileRoute('/_private/questions')({
  validateSearch: (search: Record<string, unknown>): QuestionsSearch => ({
    topicId: typeof search.topicId === 'string' ? search.topicId : undefined,
  }),
  component: () => <UnderConstructionPage page="questions" />,
})
