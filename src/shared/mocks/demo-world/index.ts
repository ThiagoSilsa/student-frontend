/**
 * Barrel do mundo da demonstração do aluno: catálogo, histórico, turma e o
 * store da sessão (ADR 0002).
 *
 * Fica separado do barrel do mecanismo (`#/shared/mocks`) de propósito: quem
 * importa daqui são as rotas de mock dos domínios, que moram no chunk carregado
 * sob demanda. A tela comum importa o mecanismo e não arrasta este código para
 * o bundle principal.
 */

export {
  buildDemoMockExams,
  countCourseContent,
  getDemoCatalog,
  isInCourse,
  isInScope,
  isInStudentCourses,
  loadDemoCatalog,
  parseStudyCatalog,
  readRawSeed,
  setDemoCatalog,
} from '../demo-catalog/demo-catalog.lib'

export {
  DEMO_CROWD_SIZE,
  buildCrowdQuestionLines,
  buildCrowdWeeklyScores,
  buildDemoCrowd,
  buildQuestionComments,
  buildQuestionStatistics,
  crowdStudentCourses,
  elapsedPeriodDays,
} from '../demo-student/demo-crowd.lib'
export type { CrowdLine, CrowdQuestionLines, CrowdStudent } from '../demo-student/demo-crowd.lib'

export { buildDemoStudentHistory } from '../demo-student/demo-history.lib'

export { buildDemoQuestionReports, withEditedQuestions } from '../demo-student/demo-reports.lib'
export type { DemoReports } from '../demo-student/demo-reports.lib'

export {
  DEMO_STUDENT_STORAGE_KEY,
  EMPTY_DEMO_ACTIVITY,
  emptyDemoCommunity,
  restoreDemoStudentState,
} from '../demo-student/demo-student.store'
export type { DemoStudentState } from '../demo-student/demo-student.store'

export {
  buildDemoWorld,
  getDemoWorld,
  initialDemoCourseIds,
  initialDemoStudentState,
  loadDemoWorld,
  mergeDemoActivity,
  readDemoActivity,
  readDemoStudent,
  setDemoWorld,
  updateDemoStudent,
} from './demo-world.lib'
export type { DemoWorld } from './demo-world.lib'

export {
  finishDemoMockExamDraft,
  finishDraft,
  settleExpiredMockExamDrafts,
  splitExpiredDrafts,
} from './demo-mock-exam-drafts.lib'

export {
  COURSE_REQUIRED_CODE,
  readOptionalCourseId,
  readRequiredCourseId,
  refuseStudentWithoutCourse,
} from './course-query.lib'
export type { CourseQueryResult } from './course-query.lib'

export { demoUuid, hashText, randomInt, seededRandom } from '../demo-random.lib'
export type { SeededRandom } from '../demo-random.lib'
