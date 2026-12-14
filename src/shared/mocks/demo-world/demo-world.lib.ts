import type { QuestionComment, QuestionReport } from '#/shared/types/community.types'
import type { StudentActivity } from '#/shared/types/student-activity.types'
import type { MockExam, StudyCatalog } from '#/shared/types/study-catalog.types'

import { buildDemoMockExams, loadDemoCatalog } from '../demo-catalog/demo-catalog.lib'
import { buildQuestionComments } from '../demo-student/demo-crowd.lib'
import { buildDemoStudentHistory } from '../demo-student/demo-history.lib'
import { buildDemoQuestionReports, withEditedQuestions } from '../demo-student/demo-reports.lib'
import {
  DEMO_STUDENT_STATE_VERSION,
  EMPTY_DEMO_ACTIVITY,
  emptyDemoCommunity,
  readDemoStudentState,
  updateDemoStudentState,
} from '../demo-student/demo-student.store'
import type { DemoStudentState } from '../demo-student/demo-student.store'
import { demoNow } from '../mock-date.lib'
import { DEFAULT_STUDENT_PREFERENCES } from '#/shared/constants/student-preferences.constant'

/*
  O mundo da demonstração do aluno: o catálogo, os simulados, o histórico
  fabricado e os comentários da turma, montados uma vez por carregamento a
  partir do relógio da demonstração (ADR 0002, decisões 5 e 6). As rotas de
  mock leem daqui depois da prontidão; o que a sessão escreve vai para o
  store do aluno.
*/

/** O que as rotas de mock do aluno consultam. */
export interface DemoWorld {
  catalog: StudyCatalog
  mockExams: MockExam[]
  /** O histórico fabricado, até o instante da demonstração. */
  history: StudentActivity
  comments: QuestionComment[]
  /**
   * As denúncias que o aluno demo já tinha feito (regras de Questões, §9). A
   * questão da denúncia resolvida está uma versão acima no `catalog`.
   */
  questionReports: QuestionReport[]
  /** O instante em que o mundo foi montado. */
  builtAt: Date
}

let world: DemoWorld | null = null

/**
 * Os cursos em que o aluno demo começa: os dois concursos, com o primeiro
 * ativo (regras de cursos e recorte, §7.1).
 *
 * @param catalog - Catálogo.
 * @returns Os ids, o primeiro é o ativo.
 */
export function initialDemoCourseIds(catalog: StudyCatalog): string[] {
  return catalog.courses.filter((course) => course.kind === 'contest').map((course) => course.id)
}

/**
 * O estado inicial do aluno demo: matriculado nos dois concursos, com o
 * primeiro ativo, sem nada escrito na sessão.
 *
 * @param catalog - Catálogo.
 * @returns O estado inicial.
 */
export function initialDemoStudentState(catalog: StudyCatalog): DemoStudentState {
  const courseIds = initialDemoCourseIds(catalog)
  return {
    version: DEMO_STUDENT_STATE_VERSION,
    courseIds,
    activeCourseId: courseIds[0] ?? null,
    activity: EMPTY_DEMO_ACTIVITY,
    community: emptyDemoCommunity(),
    notebooks: [],
    notebookResets: [],
    mockExamDrafts: [],
    profile: { name: null },
    preferences: { ...DEFAULT_STUDENT_PREFERENCES },
    subscription: { canceledAt: null, startedOn: null },
  }
}

/**
 * Monta o mundo a partir de um catálogo, sem carregar nada.
 *
 * @param catalog - Catálogo.
 * @param now - Instante de referência.
 * @returns O mundo.
 */
export function buildDemoWorld(catalog: StudyCatalog, now: Date): DemoWorld {
  const mockExams = buildDemoMockExams(catalog)
  const history = buildDemoStudentHistory({
    catalog,
    mockExams,
    courseIds: initialDemoCourseIds(catalog),
    now,
  })
  const reports = buildDemoQuestionReports({ catalog, answers: history.questionAnswers, now })
  return {
    catalog: withEditedQuestions(catalog, reports.editedQuestionIds),
    mockExams,
    history,
    comments: buildQuestionComments(catalog, now),
    questionReports: reports.reports,
    builtAt: now,
  }
}

/**
 * Carrega a amostra e monta o mundo, uma vez por carregamento.
 *
 * @returns O mundo.
 */
export async function loadDemoWorld(): Promise<DemoWorld> {
  if (world) return world
  const catalog = await loadDemoCatalog()
  world ??= buildDemoWorld(catalog, demoNow())
  return world
}

/**
 * O mundo já montado.
 *
 * @returns O mundo.
 * @throws Error antes da prontidão.
 */
export function getDemoWorld(): DemoWorld {
  if (!world) throw new Error('O mundo da demonstração ainda não carregou (whenMockReady).')
  return world
}

/**
 * Troca o mundo em memória. Só para testes.
 *
 * @param next - Mundo a usar, ou `null`.
 */
export function setDemoWorld(next: DemoWorld | null): void {
  world = next
}

/**
 * O estado do aluno demo em vigor.
 *
 * @returns O estado guardado, ou o inicial.
 */
export function readDemoStudent(): DemoStudentState {
  return readDemoStudentState(() => initialDemoStudentState(getDemoWorld().catalog))
}

/**
 * Muda e grava o estado do aluno demo.
 *
 * @param update - A mudança.
 * @returns O estado gravado.
 */
export function updateDemoStudent(
  update: (state: DemoStudentState) => DemoStudentState,
): DemoStudentState {
  return updateDemoStudentState(() => initialDemoStudentState(getDemoWorld().catalog), update)
}

/**
 * Junta o histórico fabricado e o que a sessão gravou, numa atividade só.
 *
 * @param history - O histórico fabricado.
 * @param session - O que a sessão gravou.
 * @returns A atividade inteira do aluno demo.
 */
export function mergeDemoActivity(
  history: StudentActivity,
  session: StudentActivity,
): StudentActivity {
  return {
    questionAnswers: [...history.questionAnswers, ...session.questionAnswers],
    mockExamAttempts: [...history.mockExamAttempts, ...session.mockExamAttempts],
    quizAnswers: [...history.quizAnswers, ...session.quizAnswers],
    summaryReviews: [...history.summaryReviews, ...session.summaryReviews],
    flashcardReviews: [...history.flashcardReviews, ...session.flashcardReviews],
  }
}

/**
 * A atividade inteira do aluno demo: o histórico fabricado mais o que a
 * sessão gravou (ADR 0002, decisão 6).
 *
 * @returns A atividade.
 */
export function readDemoActivity(): StudentActivity {
  return mergeDemoActivity(getDemoWorld().history, readDemoStudent().activity)
}
