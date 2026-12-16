import { z } from 'zod'

// Shared schemas
import { difficultySchema, questionOriginSchema } from '#/shared/schemas/study-catalog.schema'

// Lib
import { toFilterList } from '#/shared/lib/question-filter-lists.lib'

// Schemas
import { questionPagingSearchShape } from './question-paging-search.schema'
import { questionScopeSchema, questionStatusSchema } from './questions.schema'

/** Um id ou texto de filtro. */
const idItem = z.string().min(1)

/** Um ano de quatro dígitos, como texto. */
const yearItem = z.string().regex(/^\d{4}$/)

/**
 * Os filtros já lidos: cada um, quando tem valor, é uma lista sem vazios nem
 * repetidos (regras de Questões, §3.9). É também o formato que a rota de mock
 * aceita (`readQuestionFilters`).
 */
export const questionFilterListsSchema = z.object({
  disciplineIds: z.array(idItem).min(1).optional(),
  topicIds: z.array(idItem).min(1).optional(),
  subtopicIds: z.array(idItem).min(1).optional(),
  origins: z.array(questionOriginSchema).min(1).optional(),
  boards: z.array(idItem).min(1).optional(),
  years: z.array(yearItem).min(1).optional(),
  difficulties: z.array(difficultySchema).min(1).optional(),
  formats: z.array(idItem).min(1).optional(),
  statuses: z.array(questionStatusSchema).min(1).optional(),
})

/** O que o roteador entrega num campo de filtro: texto, número ou lista. */
const rawListField = z.union([z.string(), z.number(), z.array(z.unknown())]).optional()

/**
 * Os valores de um filtro que valem (regras de Questões, §3.11): cada valor
 * errado sai sozinho, sem derrubar os outros; a lista vazia some.
 *
 * @param item - O schema de um valor.
 * @param values - Os valores, já em lista de textos.
 * @returns Os valores válidos, ou `undefined` sem nenhum.
 */
function validValues<T extends z.ZodType<string>>(
  item: T,
  values: readonly string[],
): z.output<T>[] | undefined {
  const valid = values.flatMap((value) => {
    const parsed = item.safeParse(value)
    return parsed.success ? [parsed.data] : []
  })
  return valid.length > 0 ? valid : undefined
}

/**
 * O endereço de Questões (regras de Questões, §3.4, §3.8 e §3.11): cada
 * filtro com o nome no plural e uma lista de valores, mais a página, o
 * tamanho e a posição de um link. O nome antigo, no singular e com um valor
 * (`?topicId=…`, dos links de antes da D36), entra na lista do plural; o
 * subassunto sem assunto sai (§3.10). O escopo (§3.16) vai em `scope`, só
 * quando é "Todas as questões"; "Meu curso", o padrão, fica de fora. O que
 * vier errado só some.
 */
export const questionsSearchSchema = z
  .object({
    scope: questionScopeSchema.optional().catch(undefined),
    disciplineIds: rawListField.catch(undefined),
    topicIds: rawListField.catch(undefined),
    subtopicIds: rawListField.catch(undefined),
    origins: rawListField.catch(undefined),
    boards: rawListField.catch(undefined),
    years: rawListField.catch(undefined),
    difficulties: rawListField.catch(undefined),
    formats: rawListField.catch(undefined),
    statuses: rawListField.catch(undefined),
    // Os nomes de antes da D36 (§3.11).
    disciplineId: rawListField.catch(undefined),
    topicId: rawListField.catch(undefined),
    subtopicId: rawListField.catch(undefined),
    origin: rawListField.catch(undefined),
    board: rawListField.catch(undefined),
    year: rawListField.catch(undefined),
    difficulty: rawListField.catch(undefined),
    format: rawListField.catch(undefined),
    status: rawListField.catch(undefined),
    ...questionPagingSearchShape,
  })
  .transform(
    (
      raw,
    ): z.output<typeof questionFilterListsSchema> & QuestionPagingFields & QuestionScopeField => {
      /** O filtro no nome novo e no antigo, numa lista só. */
      const both = (current: unknown, legacy: unknown) => [
        ...new Set([...toFilterList(current), ...toFilterList(legacy)]),
      ]
      const topicIds = validValues(idItem, both(raw.topicIds, raw.topicId))
      const read = {
        // §3.16: "Meu curso" é o padrão e fica fora do endereço.
        scope: raw.scope === 'all' ? raw.scope : undefined,
        disciplineIds: validValues(idItem, both(raw.disciplineIds, raw.disciplineId)),
        topicIds,
        // O subassunto só vale com algum assunto (§3.10).
        subtopicIds: topicIds
          ? validValues(idItem, both(raw.subtopicIds, raw.subtopicId))
          : undefined,
        origins: validValues(questionOriginSchema, both(raw.origins, raw.origin)),
        boards: validValues(idItem, both(raw.boards, raw.board)),
        years: validValues(yearItem, both(raw.years, raw.year)),
        difficulties: validValues(difficultySchema, both(raw.difficulties, raw.difficulty)),
        formats: validValues(idItem, both(raw.formats, raw.format)),
        statuses: validValues(questionStatusSchema, both(raw.statuses, raw.status)),
        page: raw.page,
        pageSize: raw.pageSize,
        position: raw.position,
      }
      // Só os campos com valor: o endereço não ganha chaves vazias.
      return Object.fromEntries(Object.entries(read).filter(([, value]) => value !== undefined))
    },
  )

/** A página, o tamanho e a posição, como o endereço os lê (§3.8). */
type QuestionPagingFields = { page?: number; pageSize?: number; position?: number }

/** O escopo no endereço: só "Todas as questões" (§3.16). */
type QuestionScopeField = { scope?: 'all' }
