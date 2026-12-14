// Lib
import { subtopicsOf, topicsOf } from './question-filters.lib'

// Constants
import { QUESTION_STATUSES } from '../constants/questions.constants'

// Types
import type { Translate } from '#/shared/types/translate.types'
import type {
  QuestionFilterKey,
  QuestionFilterOptions,
  QuestionFilters,
} from '../types/questions.types'

/** Uma opção pronta para o seletor e para a ficha. */
export type FilterSelectOption = { id: string; name: string }

/**
 * O nome de um valor fixo de filtro: origem, dificuldade, formato e situação
 * têm tradução; banca e ano se escrevem como vêm. O formato desconhecido
 * aparece como veio do conteúdo.
 */
function fixedValueName(key: QuestionFilterKey, value: string, t: Translate): string {
  if (key === 'origin' || key === 'difficulty' || key === 'status') return t(`${key}.${value}`)
  if (key === 'format') return t(`format.${value}`, { defaultValue: value })
  return value
}

/**
 * As opções de cada filtro, com o nome e quantas questões do curso têm cada
 * uma (regras de Questões, §3.1). Assunto e subassunto seguem a disciplina e
 * o assunto escolhidos (§3.2). A situação não tem contagem: depende do aluno.
 *
 * @param options - As opções do curso.
 * @param filters - Os filtros em vigor.
 * @param t - O `t` do namespace `questions`.
 * @returns As opções de cada filtro.
 */
export function buildFilterSelectOptions(
  options: QuestionFilterOptions,
  filters: QuestionFilters,
  t: Translate,
): Record<QuestionFilterKey, FilterSelectOption[]> {
  const counted = (key: QuestionFilterKey, list: { id: string; name?: string; count: number }[]) =>
    list.map((item) => ({
      id: item.id,
      name: t('filters.option', {
        name: item.name ?? fixedValueName(key, item.id, t),
        count: item.count,
      }),
    }))

  return {
    disciplineId: counted('disciplineId', options.disciplines),
    topicId: counted('topicId', topicsOf(options, filters.disciplineId)),
    subtopicId: counted('subtopicId', subtopicsOf(options, filters.topicId)),
    origin: counted('origin', options.origins),
    board: counted('board', options.boards),
    year: counted('year', options.years),
    difficulty: counted('difficulty', options.difficulties),
    format: counted('format', options.formats),
    status: QUESTION_STATUSES.map((id) => ({ id, name: t(`status.${id}`) })),
  }
}

/**
 * O nome do valor em uso, para a ficha (sem a contagem). Disciplina, assunto
 * e subassunto saem das opções do curso; enquanto elas não chegam, ou quando
 * o valor não está nelas, a ficha diz isso, e nunca mostra o id.
 *
 * @param key - O filtro.
 * @param value - O valor em uso.
 * @param options - As opções do curso, se já chegaram.
 * @param t - O `t` do namespace `questions`.
 * @returns O nome do valor.
 */
export function filterValueName(
  key: QuestionFilterKey,
  value: string,
  options: QuestionFilterOptions | undefined,
  t: Translate,
): string {
  if (key === 'disciplineId' || key === 'topicId' || key === 'subtopicId') {
    if (!options) return t('filters.loading')
    const list =
      key === 'disciplineId'
        ? options.disciplines
        : key === 'topicId'
          ? options.topics
          : options.subtopics
    return list.find((item) => item.id === value)?.name ?? t('filters.unavailable')
  }
  return fixedValueName(key, value, t)
}
