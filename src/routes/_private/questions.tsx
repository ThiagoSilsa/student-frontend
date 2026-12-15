import { createFileRoute, redirect } from '@tanstack/react-router'

// Pages
import { QuestionsPage } from '#/features/questions/routes'

// Schemas
import { questionsSearchSchema } from '#/features/questions/schemas/questions-search.schema'

// Lib
import {
  hasLegacyQuestionFilterNames,
  withoutLegacyQuestionFilterNames,
} from '#/shared/lib/question-filter-lists.lib'

/**
 * Questões (regras de Questões): os filtros, a página e o tamanho dela ficam
 * no endereço (§3.4, §3.8 e §3.11). O endereço com o nome antigo de um filtro
 * (`?topicId=…`, de antes da D36) é reescrito no formato novo, sem entrar no
 * histórico. A reescrita mora aqui, e não num efeito da página: a rota só vê
 * o próprio endereço, e a página ainda montada veria o da próxima.
 */
export const Route = createFileRoute('/_private/questions')({
  validateSearch: questionsSearchSchema,
  beforeLoad: ({ location, search }) => {
    if (hasLegacyQuestionFilterNames(location.search)) {
      throw redirect({
        to: '/questions',
        search: withoutLegacyQuestionFilterNames(search),
        replace: true,
      })
    }
  },
  component: QuestionsPage,
})
