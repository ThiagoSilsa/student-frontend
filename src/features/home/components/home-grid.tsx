// Components
import { CourseCard } from './course-card'
import { ErrorNotebookCard, FlashcardsCard, MockExamCard, RankingCard } from './home-cards'
import { ImportantDatesCard } from './important-dates-card'
import { NoCourseCard } from './no-course-card'
import { RhythmCard } from './rhythm-card'

// Lib
import { showsImportantDates } from '../lib/home-course.lib'

// Types
import type { HomeSummary } from '../types/home.types'

/** O card largo: a linha inteira até o `md` e dois terços a partir do `lg`. */
const WIDE = 'md:col-span-2'

/** O card estreito ao lado de um largo: a linha inteira no `md` e um terço no `lg`. */
const SIDE = 'md:col-span-2 lg:col-span-1'

/**
 * Os cards do Início na ordem do §9.2 das regras: no alto, o curso com a
 * próxima ação e as datas ao lado; logo abaixo, "Seu ritmo" e os flashcards;
 * depois, o caderno de erros, o ranking e o simulado. Sem curso, o convite do
 * §2.6 no alto, e só os cards globais.
 */
export function HomeGrid({ summary }: { summary: HomeSummary }) {
  const { course, flashcards, ranking, nextMockExam } = summary
  const withDates = course !== null && showsImportantDates(course)

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {course ? (
        <>
          <CourseCard
            course={course}
            last={summary.continueStudying}
            today={summary.today}
            wide={!withDates}
            className={withDates ? WIDE : 'md:col-span-2 lg:col-span-3'}
          />
          {withDates ? (
            <ImportantDatesCard course={course} today={summary.today} className={SIDE} />
          ) : null}
        </>
      ) : (
        <NoCourseCard
          last={summary.continueStudying}
          today={summary.today}
          className="md:col-span-2 lg:col-span-3"
        />
      )}
      <RhythmCard summary={summary} className={WIDE} />
      {/* Sem curso, o caderno de erros (global) fica ao lado do ritmo. */}
      {flashcards ? <FlashcardsCard flashcards={flashcards} /> : null}
      <ErrorNotebookCard notebook={summary.errorNotebook} />
      {ranking ? <RankingCard ranking={ranking} /> : null}
      {nextMockExam ? <MockExamCard exam={nextMockExam} /> : null}
    </div>
  )
}
