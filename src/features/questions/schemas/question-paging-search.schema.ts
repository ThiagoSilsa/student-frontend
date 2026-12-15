import { z } from 'zod'

// Constants
import { QUESTION_PAGE_SIZES } from '../constants/questions.constants'

/*
  A página no endereço de Questões e da resolução de um caderno (regras de
  Questões, §3.8): `page`, `pageSize` (5, 10 ou 20) e a `position` de um link
  antigo ou do "Continuar" de um caderno. O valor que não vale só some.
*/

/** Uma página, a partir de 1. */
export const pageSearchField = z.coerce.number().int().min(1).optional().catch(undefined)

/** O tamanho da página: 5, 10 ou 20. */
export const pageSizeSearchField = z.coerce
  .number()
  .int()
  .refine((value) => (QUESTION_PAGE_SIZES as readonly number[]).includes(value))
  .optional()
  .catch(undefined)

/** A posição de uma questão no recorte, a partir de 1 (§3.8). */
export const positionSearchField = z.coerce.number().int().min(1).optional().catch(undefined)

/** Os campos da página, para juntar a cada endereço. */
export const questionPagingSearchShape = {
  page: pageSearchField,
  pageSize: pageSizeSearchField,
  position: positionSearchField,
}
