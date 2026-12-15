import { z } from 'zod'

// Schemas
import { studyPointSchema, summarySectionSchema } from './study-catalog.schema'

/*
  O resumo fora do Aprendizado (regras de Questões, §5.4; regras de
  Aprendizado, §3.6; ADR 0005, adendo do resumo em shared): a referência leve
  que a correção da questão leva e o corpo que a janela busca por id.
*/

/** Um resumo da questão, na correção: o botão "Revisar o assunto no resumo". */
export const summaryRefSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1),
  topicName: z.string().min(1),
})

/** `GET /learn/summaries/:id`: o resumo para ler, sem revisado e sem "Treinar". */
export const summaryViewSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1),
  articles: z.string(),
  topicId: z.uuid(),
  topicName: z.string().min(1),
  disciplineName: z.string().min(1),
  idea: z.string().min(1),
  sections: z.array(summarySectionSchema),
  pitfalls: z.array(studyPointSchema),
  mnemonic: z.string().nullable(),
})
