// Types
import type {
  QuestionFilterOptions,
  QuestionFilters,
  QuestionScope,
} from '../types/questions.types'

/*
  A chave "Meu curso / Todas as questões" de Questões (regras de Questões,
  §2.4 e §3.16; decisão D69 do plano): o escopo que vale, o que a troca faz
  com os filtros e o endereço antigo com uma disciplina do sistema.
*/

/**
 * O escopo que vale (§2.4): sem curso, só existe o catálogo inteiro; com
 * curso, o do endereço, ou "Meu curso" sem ele.
 *
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @param requested - O escopo do endereço, se houver.
 * @returns O escopo da lista e das opções.
 */
export function effectiveQuestionScope(
  courseId: string | null,
  requested: QuestionScope | undefined,
): QuestionScope {
  return courseId === null ? 'all' : (requested ?? 'course')
}

/**
 * O curso do caderno criado pelos filtros (§3.16; regras de Cadernos, §3.5):
 * em "Todas as questões", o catálogo inteiro, como sem curso.
 *
 * @param courseId - O curso ativo, ou `null` sem curso.
 * @param scope - O escopo em uso.
 * @returns O curso do envio, ou `null` para o catálogo inteiro.
 */
export function notebookCourseId(courseId: string | null, scope: QuestionScope): string | null {
  return scope === 'all' ? null : courseId
}

/**
 * Os filtros ao trocar de escopo (§3.16): o de disciplina sai, porque os ids
 * mudam (a seção do edital num lado, a disciplina do sistema no outro); os
 * outros ficam, e o que o recorte novo não tiver sai depois, como numa troca
 * de curso (§3.5).
 *
 * @param filters - Os filtros em uso.
 * @returns Os filtros sem a disciplina; o mesmo objeto quando não havia.
 */
export function filtersForScopeChange(filters: QuestionFilters): QuestionFilters {
  if (!filters.disciplineIds) return filters
  const { disciplineIds: _dropped, ...rest } = filters
  return rest
}

/**
 * As disciplinas do endereço que as opções do recorte não têm (§3.15 e
 * §3.16): um link de antes da D66, de outro curso ou de "Todas as questões".
 *
 * @param filters - Os filtros do endereço.
 * @param options - As opções do recorte em uso.
 * @returns Os ids desconhecidos, na ordem do endereço.
 */
export function unknownDisciplineIds(
  filters: QuestionFilters,
  options: Pick<QuestionFilterOptions, 'disciplines'>,
): string[] {
  const known = new Set(options.disciplines.map((discipline) => discipline.id))
  return (filters.disciplineIds ?? []).filter((id) => !known.has(id))
}

/**
 * Se o endereço de "Meu curso" traz uma disciplina do sistema (§3.16): com
 * curso, ele abre em "Todas as questões" com o filtro, em vez de perdê-lo.
 *
 * @param unknownIds - As disciplinas que o curso não tem.
 * @param catalogOptions - As opções de "Todas as questões", com as disciplinas do sistema.
 * @returns Se alguma é disciplina do sistema.
 */
export function hasSystemDiscipline(
  unknownIds: readonly string[],
  catalogOptions: Pick<QuestionFilterOptions, 'disciplines'>,
): boolean {
  const system = new Set(catalogOptions.disciplines.map((discipline) => discipline.id))
  return unknownIds.some((id) => system.has(id))
}

/** O que a página faz com os filtros do endereço, quando as opções chegam. */
export type ScopeFiltersAction =
  /** Espera: as opções de "Todas" ainda vão dizer se a disciplina é do sistema. */
  | { kind: 'wait' }
  /** Passa a "Todas as questões" com os mesmos filtros (§3.16). */
  | { kind: 'show-all' }
  /** Grava os filtros que o recorte tem (§3.5). */
  | { kind: 'keep'; filters: QuestionFilters }
  /** Nada a fazer. */
  | { kind: 'none' }

/** O que a decisão precisa. */
export type ScopeFiltersInput = {
  filters: QuestionFilters
  /** As disciplinas do endereço que o recorte em uso não tem. */
  unknownIds: readonly string[]
  /** As opções de "Todas", quando chegaram. */
  catalogOptions: Pick<QuestionFilterOptions, 'disciplines'> | undefined
  /** Se a consulta das opções de "Todas" falhou: aí a disciplina sai, como antes. */
  catalogFailed: boolean
  /** Os filtros que o recorte tem (`keepFiltersOfCourse`): o mesmo objeto quando nada sai. */
  kept: QuestionFilters
}

/**
 * O que fazer com os filtros do endereço (regras de Questões, §3.5, §3.15 e
 * §3.16): com uma disciplina que o recorte não tem, espera as opções de
 * "Todas"; se ela é do sistema, passa a "Todas" com os filtros; senão, ou se
 * a consulta falhou, tira o que o recorte não tem, como antes.
 *
 * @param input - Os filtros, o que o recorte não tem e as opções de "Todas".
 * @returns A ação.
 */
export function scopeFiltersAction(input: ScopeFiltersInput): ScopeFiltersAction {
  if (input.unknownIds.length > 0) {
    if (input.catalogOptions && hasSystemDiscipline(input.unknownIds, input.catalogOptions)) {
      return { kind: 'show-all' }
    }
    if (!input.catalogOptions && !input.catalogFailed) return { kind: 'wait' }
  }
  return input.kept === input.filters ? { kind: 'none' } : { kind: 'keep', filters: input.kept }
}
