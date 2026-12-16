// Types
import type { QuestionsShortcutScope } from '#/shared/types/questions-shortcut.types'

/*
  O endereço de um atalho para Questões (regras de Cadernos, §5.14, e de
  Desempenho, §4.21; decisão D70 do plano). Fica em `shared` porque Cadernos e
  Desempenho montam o mesmo endereço sem importar Questões: o filtro da linha
  e, quando o servidor diz `all`, o escopo "Todas as questões" (`?scope=all`,
  regras de Questões, §3.16). "Meu curso", o padrão, e o aluno sem curso vão
  sem escopo.
*/

/**
 * O endereço de Questões para um atalho.
 *
 * @param filters - O filtro da linha (a disciplina ou o assunto, em listas).
 * @param scope - O escopo que o servidor mandou.
 * @returns O filtro, com `scope: 'all'` só quando o atalho abre "Todas as questões".
 */
export function questionsShortcutSearch<TFilters extends Record<string, string[]>>(
  filters: TFilters,
  scope: QuestionsShortcutScope,
): TFilters & { scope?: 'all' } {
  return scope === 'all' ? { scope, ...filters } : filters
}
