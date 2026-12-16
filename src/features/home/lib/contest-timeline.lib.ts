// Lib
import { civilDaysBetween } from '#/shared/lib/brasilia-week.lib'

// Types
import type { HomeCourse } from '../types/home.types'

/*
  As datas do concurso no Início (regras do Início, §2.4, §2.7 e §2.8): a
  situação do edital, a contagem até a prova e a linha do tempo. Nada disso é
  guardado no curso: sai das datas e de hoje, em dias de Brasília no relógio
  real (§9.1). É a especificação para o `student-backend` (ADR 0002, adendo
  de 2026-12-16). As datas são `AAAA-MM-DD`, que se comparam como texto.
*/

/** As datas do curso que as contas usam. */
export type ContestDates = Pick<HomeCourse, 'kind' | 'examDate' | 'examPostponed' | 'schedule'>

/** A situação do edital (§2.4). */
export type NoticeStatus =
  | 'exam-postponed'
  | 'exam-done'
  | 'exam-today'
  | 'registration-open'
  | 'registration-closed'
  | 'notice-published'
  | 'pre-notice'

/**
 * A situação do edital, a primeira que vale na ordem do §2.4. O curso livre
 * não tem situação.
 *
 * @param course - As datas do curso.
 * @param today - Hoje em Brasília.
 * @returns A situação, ou `null` no curso livre.
 */
export function noticeStatus(course: ContestDates, today: string): NoticeStatus | null {
  if (course.kind === 'free') return null
  const { examDate, examPostponed, schedule } = course
  if (examPostponed) return 'exam-postponed'
  if (examDate && today > examDate) return 'exam-done'
  if (examDate && today === examDate) return 'exam-today'
  const { registrationStart, registrationEnd, noticePublishedOn } = schedule
  if (
    registrationStart &&
    today >= registrationStart &&
    (!registrationEnd || today <= registrationEnd)
  ) {
    return 'registration-open'
  }
  if (registrationEnd && today > registrationEnd) return 'registration-closed'
  if (noticePublishedOn && today >= noticePublishedOn) return 'notice-published'
  return 'pre-notice'
}

/** A contagem até a prova (§2.7). */
export type ExamCountdown =
  | { kind: 'days'; days: number }
  | { kind: 'today' }
  | { kind: 'done' }
  | { kind: 'postponed' }
  | { kind: 'no-date' }

/**
 * A contagem até a prova, em dias de Brasília (§2.7). A prova adiada vale
 * mais que a data, que ela não deveria ter (§2.9).
 *
 * @param course - As datas do curso.
 * @param today - Hoje em Brasília.
 * @returns Os dias que faltam, "é hoje", "realizada", "adiada" ou "sem data".
 */
export function examCountdown(
  course: Pick<ContestDates, 'examDate' | 'examPostponed'>,
  today: string,
): ExamCountdown {
  if (course.examPostponed) return { kind: 'postponed' }
  if (!course.examDate) return { kind: 'no-date' }
  const days = civilDaysBetween(today, course.examDate)
  if (days > 0) return { kind: 'days', days }
  return days === 0 ? { kind: 'today' } : { kind: 'done' }
}

/** As etapas da linha do tempo, na ordem (§2.8). */
export type TimelineStepKey = 'authorized' | 'notice' | 'registration' | 'exam'

/** O estado de uma etapa (§2.8). */
export type TimelineStepState = 'done' | 'current' | 'upcoming'

/** Uma etapa da linha do tempo, pronta para a tela. */
export interface TimelineStep {
  key: TimelineStepKey
  /** O dia da etapa, ou o primeiro dia das inscrições; `null` sem data. */
  start: string | null
  /** O último dia das inscrições; `null` nas outras etapas. */
  end: string | null
  state: TimelineStepState
  /** A etapa atual já começou ("Agora") ou ainda vai chegar ("Próxima"). */
  started: boolean
  /** A prova adiada (§2.9). */
  postponed: boolean
}

/** O que cada etapa precisa para a conta: o começo, o fim e se ela nunca conclui. */
interface StepDates {
  key: TimelineStepKey
  start: string | null
  end: string | null
  postponed: boolean
}

/**
 * A linha do tempo do concurso (§2.8): concurso autorizado, edital publicado,
 * inscrições e prova. Uma etapa conclui quando o último dia dela passou ou uma
 * etapa seguinte começou; a atual é a primeira que não concluiu; a prova
 * adiada nunca conclui. Depois da prova, todas concluem e nenhuma é a atual.
 *
 * @param course - As datas do curso.
 * @param today - Hoje em Brasília.
 * @returns As quatro etapas, na ordem; vazia no curso livre.
 */
export function contestTimeline(course: ContestDates, today: string): TimelineStep[] {
  if (course.kind === 'free') return []
  const { schedule } = course
  const steps: StepDates[] = [
    { key: 'authorized', start: schedule.authorizedOn, end: null, postponed: false },
    { key: 'notice', start: schedule.noticePublishedOn, end: null, postponed: false },
    {
      key: 'registration',
      start: schedule.registrationStart,
      end: schedule.registrationEnd,
      postponed: false,
    },
    {
      key: 'exam',
      start: course.examPostponed ? null : course.examDate,
      end: null,
      postponed: course.examPostponed,
    },
  ]
  const hasStarted = (step: StepDates) => step.start !== null && step.start <= today
  const lastDayPassed = (step: StepDates) => {
    // Inscrições sem o último dia ficam abertas, como na situação do edital (§2.4).
    if (step.key === 'registration' && step.end === null) return false
    const last = step.end ?? step.start
    return last !== null && last < today
  }
  const isDone = (step: StepDates, index: number) =>
    !step.postponed && (lastDayPassed(step) || steps.slice(index + 1).some(hasStarted))

  const currentIndex = steps.findIndex((step, index) => !isDone(step, index))
  return steps.map((step, index) => ({
    key: step.key,
    start: step.start,
    end: step.end,
    state:
      currentIndex === -1 || index < currentIndex
        ? 'done'
        : index === currentIndex
          ? 'current'
          : 'upcoming',
    started: hasStarted(step),
    postponed: step.postponed,
  }))
}
