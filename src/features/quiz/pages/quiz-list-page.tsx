// React
import { useEffect } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useQuizDisciplineMemory } from '../hooks/use-quiz-discipline-memory'
import { useQuizListSearch } from '../hooks/use-quiz-list-search'
import { useQuizList } from '../hooks/use-quizzes'

// Components
import { CourseRequiredState } from '#/shared/components/course-required'
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { QuizCard } from '../components/quiz-card'
import { QuizDisciplineFilter } from '../components/quiz-discipline-filter'
import { QuizEmptyCourse, QuizError, QuizSkeleton } from '../components/quiz-state'

// Lib
import { isStaleQuizDiscipline, pickQuizDiscipline } from '../lib/quiz-discipline-memory.lib'
import { ALL_QUIZ_DISCIPLINES, selectQuizDiscipline } from '../lib/quiz-list.lib'

/**
 * Os quizzes. Sem curso, o estado de escolher curso: o quiz é de um curso
 * (regras de Quiz, §2.7; D65).
 */
export function QuizListPage() {
  const { t } = useTranslation('quiz')
  const { activeCourseId: courseId, activeCourse } = useStudentCourse()

  return (
    <PageLayout>
      <Header title={t('title')} subtitle={activeCourse?.name} />
      {courseId === null ? (
        <CourseRequiredState part="quiz" />
      ) : (
        <CourseQuizList courseId={courseId} />
      )}
    </PageLayout>
  )
}

/**
 * Os quizzes do curso ativo, por disciplina, com a escolha da disciplina ou
 * "Todos" no endereço (regras de Quiz, §2 e §2.4). Sem disciplina no
 * endereço, vale a última escolhida no curso, lembrada no navegador (§2.5).
 */
function CourseQuizList({ courseId }: { courseId: string }) {
  const list = useQuizList(courseId)
  const { disciplineId, setDisciplineId } = useQuizListSearch()
  const { remembered, remember } = useQuizDisciplineMemory(courseId)
  const groups = list.data?.data
  const selection = selectQuizDiscipline(
    groups ?? [],
    pickQuizDiscipline(groups ?? [], disciplineId, remembered),
  )

  // §2.5: a disciplina lembrada que não tem mais quiz no curso é esquecida.
  useEffect(() => {
    if (groups && isStaleQuizDiscipline(groups, remembered)) remember(null)
  }, [groups, remembered, remember])

  // §2.4 e §2.5: a disciplina do endereço sem quiz no curso sai do endereço,
  // para o link não dizer uma coisa e a página mostrar outra.
  useEffect(() => {
    if (groups && isStaleQuizDiscipline(groups, disciplineId ?? null)) setDisciplineId(undefined)
  }, [groups, disciplineId, setDisciplineId])

  return list.isError ? (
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
        onChange={(id) => {
          setDisciplineId(id === ALL_QUIZ_DISCIPLINES ? undefined : id)
          remember(id)
        }}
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
  )
}
