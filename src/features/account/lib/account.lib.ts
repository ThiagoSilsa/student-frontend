// Lib
import { addCivilDays, brasiliaCivilDate } from '#/shared/lib/brasilia-week.lib'

// Constants
import {
  ACCOUNT_SECTIONS,
  DATA_EXPORT_FILE_PREFIX,
  DELETE_ACCOUNT_CONFIRMATION,
  PROFILE_NAME_LIMITS,
} from '../constants/account.constants'

// Types
import type { AccountSection } from '../types/account.types'

/*
  Regras da tela de Minha conta (regras de conta e privacidade).
*/

/**
 * A seção aberta (§2.1): uma desconhecida abre o Perfil.
 *
 * @param value - O que veio do endereço.
 * @returns A seção.
 */
export function resolveAccountSection(value: string | undefined): AccountSection {
  return (ACCOUNT_SECTIONS as readonly string[]).includes(value ?? '')
    ? (value as AccountSection)
    : 'profile'
}

/**
 * Se o nome pode ser salvo (§3.1): de 2 a 80 caracteres sem os espaços das
 * pontas, e diferente do atual.
 *
 * @param draft - O que o aluno digitou.
 * @param current - O nome atual.
 * @returns Se o botão de salvar fica ativo.
 */
export function canSaveName(draft: string, current: string): boolean {
  const name = draft.trim()
  return (
    name.length >= PROFILE_NAME_LIMITS.min &&
    name.length <= PROFILE_NAME_LIMITS.max &&
    name !== current.trim()
  )
}

/**
 * Lê um número inteiro dentro dos limites (§4.1 e §4.2).
 *
 * @param text - O que o aluno digitou.
 * @param limits - O mínimo e o máximo.
 * @returns O número, ou nulo se não for inteiro dentro dos limites.
 */
export function parseBoundedInt(text: string, limits: { min: number; max: number }): number | null {
  if (!/^\d+$/.test(text.trim())) return null
  const value = Number(text.trim())
  return value >= limits.min && value <= limits.max ? value : null
}

/**
 * Se o aluno escreveu a palavra que libera a exclusão (§7.2), sem diferença de
 * maiúsculas e sem os espaços das pontas.
 *
 * @param text - O que o aluno escreveu.
 * @returns Se a exclusão está liberada.
 */
export function isDeleteConfirmed(text: string): boolean {
  return text.trim().toLocaleUpperCase('pt-BR') === DELETE_ACCOUNT_CONFIRMATION
}

/**
 * O nome do arquivo de "Baixar meus dados" (§7.1), com o dia da exportação
 * em Brasília, como todo dia do produto.
 *
 * @param exportedAt - O instante da exportação, em ISO.
 * @returns Ex.: `techlithy-estudos-meus-dados-2026-12-14.json`.
 */
export function dataExportFileName(exportedAt: string): string {
  return `${DATA_EXPORT_FILE_PREFIX}-${brasiliaCivilDate(new Date(exportedAt))}.json`
}

/**
 * O último dia com acesso (§6.3): o período pago termina às 0h do dia da
 * renovação, em Brasília, e o último dia é o anterior.
 *
 * @param periodEnd - O fim do período, em ISO.
 * @returns O dia, `AAAA-MM-DD`.
 */
export function lastAccessDay(periodEnd: string): string {
  return addCivilDays(brasiliaCivilDate(new Date(periodEnd)), -1)
}

/**
 * O valor do plano na moeda dele (§6.1).
 *
 * @param cents - O valor em centavos.
 * @param locale - A língua da tela (`pt-BR`, `en-US`).
 * @param currency - A moeda, padrão BRL.
 * @returns Ex.: "R$ 29,90".
 */
export function formatPrice(cents: number, locale: string, currency = 'BRL'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100)
}
