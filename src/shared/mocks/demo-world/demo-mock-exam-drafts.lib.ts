// Local
import { demoUuid } from '../demo-random.lib'
import { getDemoWorld, readDemoStudent, updateDemoStudent } from './demo-world.lib'

// Types
import type {
  MockExamAttempt,
  MockExamDraft,
  QuestionAnswer,
} from '#/shared/types/student-activity.types'
import type { Question } from '#/shared/types/study-catalog.types'

/*
  A entrega de um simulado na demonstração (regras de Simulados, §4.5 e §5;
  ADR 0004, decisão 5). Mora no mundo da demonstração, e não em Simulados,
  porque Cadernos também entrega os vencidos antes de montar os cadernos de
  erros: uma entrega atrasada não pode mudar uma semana já fechada.
*/

/**
 * A entrega (§5): a tentativa e as respostas marcadas, que entram no
 * histórico com a origem "simulado" e o instante da entrega. Em branco não
 * entra no histórico (§5.3).
 *
 * @param input - O rascunho, as questões da prova, o instante da entrega e se foi o tempo.
 * @returns A tentativa e as respostas.
 */
export function finishDraft(input: {
  draft: MockExamDraft
  questions: readonly Question[]
  finishedAt: string
  timedOut: boolean
}): { attempt: MockExamAttempt; answers: QuestionAnswer[] } {
  const { draft, questions, finishedAt, timedOut } = input
  const chosen = new Map(draft.choices.map((choice) => [choice.questionId, choice.choiceIndex]))
  const graded = questions.map((question) => ({
    question,
    choiceIndex: chosen.get(question.id) ?? null,
  }))
  const answers = graded.flatMap(({ question, choiceIndex }) =>
    choiceIndex === null
      ? []
      : [
          {
            id: demoUuid(`resposta-simulado:${draft.id}:${question.id}`),
            questionId: question.id,
            choiceIndex,
            correct: choiceIndex === question.correctIndex,
            answeredAt: finishedAt,
            origin: 'mock_exam' as const,
            notebookId: null,
          },
        ],
  )
  return {
    attempt: {
      id: draft.id,
      mockExamId: draft.mockExamId,
      courseId: draft.courseId,
      startedAt: draft.startedAt,
      finishedAt,
      answers: graded.map(({ question, choiceIndex }) => ({
        questionId: question.id,
        choiceIndex,
      })),
      correctCount: answers.filter((answer) => answer.correct).length,
      timedOut,
    },
    answers,
  }
}

/**
 * Os rascunhos cujo tempo acabou (§4.5).
 *
 * @param drafts - Os rascunhos.
 * @param now - O instante da leitura.
 * @returns Os vencidos e os que seguem em andamento.
 */
export function splitExpiredDrafts(
  drafts: readonly MockExamDraft[],
  now: Date,
): { expired: MockExamDraft[]; active: MockExamDraft[] } {
  const expired = drafts.filter((draft) => Date.parse(draft.expiresAt) <= now.getTime())
  return { expired, active: drafts.filter((draft) => !expired.includes(draft)) }
}

/**
 * As questões da prova do rascunho, pelo catálogo, sem olhar os cursos do
 * aluno: a entrega não perde a marcação de um curso que saiu da lista dele.
 */
function questionsOfDraft(draft: MockExamDraft): Question[] {
  const { catalog, mockExams } = getDemoWorld()
  const exam = mockExams.find((item) => item.id === draft.mockExamId)
  const byId = new Map(catalog.questions.map((question) => [question.id, question]))
  return (exam?.questionIds ?? [])
    .map((id) => byId.get(id))
    .filter((question): question is Question => question !== undefined)
}

/**
 * Grava a entrega de um rascunho no aluno demo: a tentativa, as respostas e o
 * fim do rascunho.
 *
 * @param draft - O rascunho, com a marcação final.
 * @param finishedAt - O instante da entrega.
 * @param timedOut - Se foi a entrega do fim do tempo.
 * @returns A tentativa gravada.
 */
export function finishDemoMockExamDraft(
  draft: MockExamDraft,
  finishedAt: string,
  timedOut: boolean,
): MockExamAttempt {
  const { attempt, answers } = finishDraft({
    draft,
    questions: questionsOfDraft(draft),
    finishedAt,
    timedOut,
  })
  updateDemoStudent((state) => ({
    ...state,
    mockExamDrafts: state.mockExamDrafts.filter((item) => item.id !== draft.id),
    activity: {
      ...state.activity,
      mockExamAttempts: [...state.activity.mockExamAttempts, attempt],
      questionAnswers: [...state.activity.questionAnswers, ...answers],
    },
  }))
  return attempt
}

/**
 * Entrega no prazo os simulados cujo tempo acabou (§4.5), com o que estava
 * marcado. Toda leitura que depende das respostas chama antes.
 *
 * @param now - O instante real.
 * @returns Os rascunhos que seguem em andamento.
 */
export function settleExpiredMockExamDrafts(now: Date): MockExamDraft[] {
  const { expired, active } = splitExpiredDrafts(readDemoStudent().mockExamDrafts, now)
  for (const draft of expired) finishDemoMockExamDraft(draft, draft.expiresAt, true)
  return active
}
