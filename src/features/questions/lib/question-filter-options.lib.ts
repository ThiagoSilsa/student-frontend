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

/**
 * Uma opção pronta para o seletor e para a ficha. `muted` é a opção com 0
 * questões com os outros filtros: esmaecida, e escolhível (regras de
 * Questões, §3.14).
 */
export type FilterSelectOption = { id: string; name: string; muted: boolean }

/** Quantos nomes a ficha escreve antes do "+N" (regras de Questões, §3.12). */
export const CHIP_NAMES_SHOWN = 2

/**
 * O nome de um valor fixo de filtro: origem, dificuldade, formato e situação
 * têm tradução; banca e ano se escrevem como vêm. O formato desconhecido
 * aparece como veio do conteúdo.
 */
function fixedValueName(key: QuestionFilterKey, value: string, t: Translate): string {
  if (key === 'origins') return t(`origin.${value}`)
  if (key === 'difficulties') return t(`difficulty.${value}`)
  if (key === 'statuses') return t(`status.${value}`)
  if (key === 'formats') return t(`format.${value}`, { defaultValue: value })
  return value
}

/**
 * As opções de cada filtro, com o nome e a contagem de faceta de cada uma:
 * as questões com os outros filtros em uso (regras de Questões, §3.1 e
 * §3.14). Com 0, a opção fica esmaecida. Os assuntos são os das disciplinas
 * escolhidas, e os subassuntos, os dos assuntos escolhidos (§3.10). A
 * situação conta quando a resposta traz os números; a de antes da D48 não
 * trazia, e a situação aparece sem número.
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
      muted: item.count === 0,
    }))
  const statusCounts = new Map(options.statuses.map((item) => [item.id, item.count]))

  return {
    disciplineIds: counted('disciplineIds', options.disciplines),
    topicIds: counted('topicIds', topicsOf(options, filters.disciplineIds)),
    subtopicIds: counted('subtopicIds', subtopicsOf(options, filters.topicIds)),
    origins: counted('origins', options.origins),
    boards: counted('boards', options.boards),
    years: counted('years', options.years),
    difficulties: counted('difficulties', options.difficulties),
    formats: counted('formats', options.formats),
    statuses: QUESTION_STATUSES.map((id) => {
      const count = statusCounts.get(id)
      return count === undefined
        ? { id, name: t(`status.${id}`), muted: false }
        : { id, name: t('filters.option', { name: t(`status.${id}`), count }), muted: count === 0 }
    }),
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
  if (key === 'disciplineIds' || key === 'topicIds' || key === 'subtopicIds') {
    if (!options) return t('filters.loading')
    const list =
      key === 'disciplineIds'
        ? options.disciplines
        : key === 'topicIds'
          ? options.topics
          : options.subtopics
    return list.find((item) => item.id === value)?.name ?? t('filters.unavailable')
  }
  return fixedValueName(key, value, t)
}

/**
 * O texto da ficha de um filtro com vários valores (§3.12): os nomes
 * separados por vírgula e, passando de dois, os dois primeiros e quantos
 * faltam ("2025, 2024 +2").
 *
 * @param key - O filtro.
 * @param values - Os valores em uso.
 * @param options - As opções do curso, se já chegaram.
 * @param t - O `t` do namespace `questions`.
 * @returns O texto da ficha.
 */
export function filterValuesLabel(
  key: QuestionFilterKey,
  values: readonly string[],
  options: QuestionFilterOptions | undefined,
  t: Translate,
): string {
  const names = values
    .slice(0, CHIP_NAMES_SHOWN)
    .map((value) => filterValueName(key, value, options, t))
    .join(', ')
  const hidden = values.length - CHIP_NAMES_SHOWN
  return hidden > 0 ? t('filters.chip-more', { names, count: hidden }) : names
}
