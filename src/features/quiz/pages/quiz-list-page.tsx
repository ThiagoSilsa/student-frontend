// i18n
import { useTranslation } from 'react-i18next'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useQuizListSearch } from '../hooks/use-quiz-list-search'
import { useQuizList } from '../hooks/use-quizzes'

// Components
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { QuizCard } from '../components/quiz-card'
import { QuizDisciplineFilter } from '../components/quiz-discipline-filter'
import { QuizEmptyCourse, QuizError, QuizSkeleton } from '../components/quiz-state'

// Lib
import { ALL_QUIZ_DISCIPLINES, selectQuizDiscipline } from '../lib/quiz-list.lib'

/**
 * Os quizzes do curso ativo, por disciplina, com a escolha da disciplina ou
 * "Todos" no endereço (regras de Quiz, §2 e §2.4).
 */
export function QuizListPage() {
  const { t } = useTranslation('quiz')
  const { activeCourse } = useStudentCourse()
  const list = useQuizList(activeCourse?.id ?? null)
  const { disciplineId, setDisciplineId } = useQuizListSearch()
  const selection = selectQuizDiscipline(list.data?.data ?? [], disciplineId)

  return (
    <PageLayout>
      <Header title={t('title')} subtitle={activeCourse ? activeCourse.name : undefined} />
      {list.isError ? (
        <QuizError onRetry={() => void list.refetch()} />
      ) : !list.data ? (
        <QuizSkeleton />
      ) : list.data.data.length === 0 ? (
        <QuizEmptyCourse />
      ) : (
        <div className="flex flex-col gap-8">
          <QuizDisciplineFilter
            options={selection.options}
            selected={selection.selected}
            onChange={(id) => setDisciplineId(id === ALL_QUIZ_DISCIPLINES ? undefined : id)}
          />
          {selection.groups.map((group) => (
            <section key={group.disciplineId} className="flex flex-col gap-3">
              <h2 className="text-lg font-semibold">{group.disciplineName}</h2>
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {group.quizzes.map((quiz) => (
                  <li key={quiz.id} className="flex flex-col [&>*]:flex-1">
                    <QuizCard quiz={quiz} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </PageLayout>
  )
}
