// i18n
import { useTranslation } from 'react-i18next'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useMockExamList } from '../hooks/use-mock-exams'

// Components
import { CourseRequiredState } from '#/shared/components/course-required'
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { MockExamCard } from '../components/mock-exam-card'
import { MockExamsError, MockExamsSkeleton } from '../components/mock-exams-state'

/**
 * Os simulados do curso ativo (regras de Simulados, §2). Sem curso, o estado
 * de escolher curso: o simulado é a prova de um edital (§2.3).
 */
export function MockExamsPage() {
  const { t } = useTranslation('mockExams')
  const { activeCourseId, activeCourse } = useStudentCourse()
  const list = useMockExamList(activeCourseId)

  return (
    <PageLayout>
      <Header title={t('title')} subtitle={activeCourse?.name} />
      {activeCourseId === null ? (
        <CourseRequiredState part="mock-exams" />
      ) : list.isError ? (
        <MockExamsError onRetry={() => void list.refetch()} />
      ) : !list.data ? (
        <MockExamsSkeleton />
      ) : list.data.data.length === 0 ? (
        <p className="text-muted-foreground py-14 text-center text-sm">{t('list.empty')}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.data.data.map((exam) => (
            <li key={exam.id} className="flex flex-col [&>*]:flex-1">
              <MockExamCard exam={exam} />
            </li>
          ))}
        </ul>
      )}
    </PageLayout>
  )
}
