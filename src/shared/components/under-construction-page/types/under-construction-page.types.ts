/** As páginas que ainda não existem, com o título em `common.pages`. */
export type UnderConstructionPageKey =
  | 'home'
  | 'questions'
  | 'notebooks'
  | 'mock-exams'
  | 'flashcards'
  | 'learn'
  | 'quiz'
  | 'performance'
  | 'ranking'
  | 'account'
  | 'backoffice-dashboard'
  | 'backoffice-goals'
  | 'backoffice-courses'
  | 'backoffice-content'
  | 'backoffice-reports'
  | 'backoffice-moderation'
  | 'backoffice-students'
  | 'backoffice-team'

/** Props da página em construção. */
export type UnderConstructionPageProps = {
  /** A página, que dá o título. */
  page: UnderConstructionPageKey
}
