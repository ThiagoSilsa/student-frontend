import type { QuestionReport } from '#/shared/types/community.types'
import type { QuestionAnswer } from '#/shared/types/student-activity.types'
import type { StudyCatalog } from '#/shared/types/study-catalog.types'

import { demoUuid } from '../demo-random.lib'

/*
  As denúncias que o aluno demo já fez antes da sessão (regras de Questões,
  §9): uma resolvida pela equipe, numa questão que mudou de versão depois
  (o selo "alterada desde a sua denúncia", §9.3), e uma ainda em análise
  (§9.2). Saem do histórico fabricado, em questões que ele errou, e por isso
  acompanham o relógio da demonstração.
*/

/** Um dia em milissegundos. */
const DAY_MS = 24 * 60 * 60 * 1000

/** Quanto tempo depois da resposta o aluno reportou. */
const REPORT_DELAY_MS = 10 * 60 * 1000

/** Quantos dias a equipe levou para resolver a denúncia antiga. */
const RESOLUTION_DAYS = 2

/** A denúncia resolvida é de uma resposta errada mais velha que isto. */
const RESOLVED_MIN_AGE_DAYS = 7

/**
 * A resposta da equipe. É conteúdo da demonstração, não texto da interface, e
 * por isso fica em português, como as questões.
 */
const TEAM_REPLY =
  'Conferimos no texto da lei: o gabarito está certo, mas o comentário não explicava a alternativa errada. Reescrevemos o comentário. Obrigado por avisar!'

/** O que as denúncias antigas precisam saber. */
export interface DemoReportsInput {
  catalog: StudyCatalog
  /** As respostas fabricadas do aluno, em ordem cronológica. */
  answers: QuestionAnswer[]
  now: Date
}

/** As denúncias antigas e as questões que a equipe mudou por causa delas. */
export interface DemoReports {
  reports: QuestionReport[]
  /** As questões editadas depois da denúncia: sobem uma versão. */
  editedQuestionIds: string[]
}

/**
 * As denúncias que o aluno demo já fez: a resolvida vem da resposta errada
 * mais recente com mais de uma semana; a aberta, da resposta errada mais
 * recente, se for de outra questão.
 *
 * @param input - Catálogo, respostas fabricadas e o instante de referência.
 * @returns As denúncias, da mais antiga à mais recente, e as questões editadas.
 */
export function buildDemoQuestionReports(input: DemoReportsInput): DemoReports {
  const versions = new Map(input.catalog.questions.map((question) => [question.id, question]))
  const wrong = input.answers.filter((answer) => !answer.correct && versions.has(answer.questionId))
  const cutoff = input.now.getTime() - RESOLVED_MIN_AGE_DAYS * DAY_MS
  const old = wrong.filter((answer) => new Date(answer.answeredAt).getTime() < cutoff).at(-1)
  const recent = wrong.filter((answer) => answer.questionId !== old?.questionId).at(-1)

  const reports: QuestionReport[] = []
  if (old) {
    const createdAt = new Date(new Date(old.answeredAt).getTime() + REPORT_DELAY_MS)
    reports.push({
      id: demoUuid(`denuncia-antiga:${old.id}`),
      questionId: old.questionId,
      questionVersion: versions.get(old.questionId)?.version ?? 1,
      type: 'wrong_answer',
      text: 'Acho que a alternativa que marquei também está de acordo com o artigo.',
      createdAt: createdAt.toISOString(),
      status: 'resolved',
      teamReply: TEAM_REPLY,
      resolvedAt: new Date(createdAt.getTime() + RESOLUTION_DAYS * DAY_MS).toISOString(),
    })
  }
  if (recent) {
    reports.push({
      id: demoUuid(`denuncia-aberta:${recent.id}`),
      questionId: recent.questionId,
      questionVersion: versions.get(recent.questionId)?.version ?? 1,
      type: 'statement_error',
      text: 'O enunciado ficou confuso na parte final.',
      createdAt: new Date(new Date(recent.answeredAt).getTime() + REPORT_DELAY_MS).toISOString(),
      status: 'open',
      teamReply: null,
      resolvedAt: null,
    })
  }

  return { reports, editedQuestionIds: old ? [old.questionId] : [] }
}

/**
 * O catálogo com as questões editadas uma versão acima, como a equipe as
 * deixou depois da denúncia.
 *
 * @param catalog - Catálogo.
 * @param editedQuestionIds - Questões editadas.
 * @returns Um catálogo novo; o recebido não muda.
 */
export function withEditedQuestions(
  catalog: StudyCatalog,
  editedQuestionIds: readonly string[],
): StudyCatalog {
  if (editedQuestionIds.length === 0) return catalog
  const edited = new Set(editedQuestionIds)
  return {
    ...catalog,
    questions: catalog.questions.map((question) =>
      edited.has(question.id) ? { ...question, version: question.version + 1 } : question,
    ),
  }
}
