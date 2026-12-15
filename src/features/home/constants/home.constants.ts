// Constants
import { COURSE_SCOPE_KEY } from '#/shared/constants/student-query-keys.constant'

/** Os dias da semana de segunda a domingo no card "Seu ritmo" (regras do Início, §3.5). */
export const WEEK_DAYS = 7

/**
 * A chave da consulta do Início sem curso ativo (ADR 0002, adendo de
 * 2026-12-16). Fica sob o prefixo do recorte para as mudanças que marcam o
 * Início como velho (trocar de curso, preferências) a alcançarem também.
 */
export const HOME_NO_COURSE_QUERY_KEY = [...COURSE_SCOPE_KEY, 'none', 'home'] as const

/** A folga depois da virada do dia de Brasília antes de pedir o Início de novo (§9.3), em ms. */
export const DAY_ROLLOVER_SLACK_MS = 1_000
