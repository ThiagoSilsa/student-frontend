import { z } from 'zod'

// Constants
import {
  DAILY_GOAL_LIMITS,
  FLASHCARDS_PER_DAY_LIMITS,
} from '#/shared/constants/student-preferences.constant'

/*
  As preferências de estudo do aluno (regras de conta e privacidade, §4; ADR
  0006, decisão 1): contrato de `GET /me/preferences` e `PUT
  /me/preferences`. Ficam em `shared` porque o store da demonstração, o
  Início, Flashcards e Minha conta dependem delas.
*/

/** A meta do dia e o lote de flashcards, globais. */
export const studentPreferencesSchema = z.object({
  dailyGoal: z.int().min(DAILY_GOAL_LIMITS.min).max(DAILY_GOAL_LIMITS.max),
  flashcardsPerDay: z.int().min(FLASHCARDS_PER_DAY_LIMITS.min).max(FLASHCARDS_PER_DAY_LIMITS.max),
})

export type StudentPreferences = z.infer<typeof studentPreferencesSchema>
