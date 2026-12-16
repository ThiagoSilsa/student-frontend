// Lib
import { addCivilDays } from '#/shared/lib/brasilia-week.lib'
import { isCivilDate } from '#/shared/lib/civil-date.lib'

// Constants
import {
  DEFAULT_SUBJECT_PERIOD,
  SUBJECT_PERIOD_DAYS,
  SUBJECT_PERIODS,
} from '../constants/performance.constants'

// Types
import type { SubjectPeriod, SubjectPeriodRequest } from '../types/performance.types'

/*
  O período da aba por disciplina e assunto (regras de Desempenho, §4.6). Os
  dias são os de Brasília: quem resolve o período é o servidor, a partir de
  "hoje" no relógio real (§2.3); a tela só manda o atalho, ou os dois dias do
  personalizado.
*/

/** O período resolvido: o atalho e os dias, os dois incluídos. */
export type ResolvedSubjectPeriod = { period: SubjectPeriod; from: string; to: string }

/**
 * Se o valor é um dos períodos.
 *
 * @param value - O valor lido.
 * @returns Se é um período.
 */
export function isSubjectPeriod(value: string): value is SubjectPeriod {
  return (SUBJECT_PERIODS as readonly string[]).includes(value)
}

/**
 * Resolve o período pedido em dias (§4.6): "N dias" são hoje e os N − 1
 * dias antes; o personalizado são os dois dias escolhidos. Sem período, vale
 * o padrão (7 dias desde a D51, §4.12).
 *
 * @param request - O período e, no personalizado, os dois dias (`AAAA-MM-DD`).
 * @param today - Hoje em Brasília, `AAAA-MM-DD`.
 * @returns O período resolvido, ou nulo quando o pedido é inválido.
 */
export function resolveSubjectPeriod(
  request: { period?: string | null; from?: string | null; to?: string | null },
  today: string,
): ResolvedSubjectPeriod | null {
  const period = request.period ?? DEFAULT_SUBJECT_PERIOD
  if (!isSubjectPeriod(period)) return null
  if (period === 'custom') {
    const { from, to } = request
    if (!from || !to || !isCivilDate(from) || !isCivilDate(to) || from > to) return null
    return { period, from, to }
  }
  return { period, from: addCivilDays(today, -(SUBJECT_PERIOD_DAYS[period] - 1)), to: today }
}

/**
 * O que a tela pede, a partir do endereço (§4.6 e §9): o personalizado só com
 * os dois dias, na ordem; pela metade, a aba segue no padrão.
 *
 * @param search - O período e os dias do endereço.
 * @returns O pedido.
 */
export function subjectPeriodRequest(search: {
  period?: SubjectPeriod
  from?: string
  to?: string
}): SubjectPeriodRequest {
  const period = search.period ?? DEFAULT_SUBJECT_PERIOD
  if (period !== 'custom') return { period }
  const { from, to } = search
  if (from && to && from <= to) return { period, from, to }
  return { period: DEFAULT_SUBJECT_PERIOD }
}
