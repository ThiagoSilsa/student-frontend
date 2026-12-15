// React
import { memo } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Check } from 'lucide-react'

// Components
import { Badge } from '#/shared/components/ui/badge'

// Lib
import { courseExamDateStatus } from '#/shared/lib/course-exam-date.lib'
import { formatDayMonthYear } from '#/shared/lib/format-date.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type { StudentCourse } from '#/shared/types/student-profile.types'

interface CourseOptionCardProps {
  course: StudentCourse
  selected: boolean
  disabled?: boolean
  onToggle: (courseId: string) => void
}

/**
 * Um curso na tela de escolha (regras de cursos e recorte, §5.5): tipo,
 * banca, data da prova (ou "Prova adiada", §5.11), tamanho da prova e do
 * conteúdo. O cartão inteiro é a caixa de marcar.
 */
function CourseOptionCardComponent({
  course,
  selected,
  disabled = false,
  onToggle,
}: CourseOptionCardProps) {
  const { t, i18n } = useTranslation('courses')
  const exam = courseExamDateStatus(course)
  const examDate =
    exam.kind === 'scheduled'
      ? [formatDayMonthYear(exam.date, i18n.language), course.examPeriod].filter(Boolean).join(', ')
      : t(exam.kind === 'postponed' ? 'card.postponed' : 'card.no-date')
  const subtitle = [course.board, course.position].filter(Boolean).join(' · ')
  const { questions, summaries, flashcards } = course.contentCounts

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      disabled={disabled}
      onClick={() => onToggle(course.id)}
      className={cn(
        'bg-card text-card-foreground flex h-full cursor-pointer flex-col gap-3 rounded-xl border p-4 text-left shadow-xs transition-[border-color,box-shadow] outline-none',
        'hover:border-primary/60 focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-60',
        selected && 'border-primary ring-primary/25 ring-2',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <Badge variant={course.kind === 'contest' ? 'secondary' : 'outline'}>
          {t(`kind.${course.kind}`)}
        </Badge>
        <span
          aria-hidden="true"
          className={cn(
            'flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors',
            selected ? 'bg-primary border-primary text-primary-foreground' : 'border-input',
          )}
        >
          {selected && <Check className="size-3.5" />}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-base leading-snug font-semibold">{course.name}</span>
        {subtitle && <span className="text-muted-foreground text-sm">{subtitle}</span>}
      </div>

      {course.kind === 'contest' && (
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
          <dt className="text-muted-foreground">{t('card.exam-date')}</dt>
          <dd className="text-right font-medium">{examDate}</dd>
          <dt className="text-muted-foreground">{t('card.exam-questions')}</dt>
          <dd className="text-right font-medium">{course.totalQuestions}</dd>
        </dl>
      )}

      <p className="text-muted-foreground mt-auto border-t pt-3 text-xs">
        {t('card.content', { questions, summaries, flashcards })}
      </p>
    </button>
  )
}

export const CourseOptionCard = memo(CourseOptionCardComponent)
