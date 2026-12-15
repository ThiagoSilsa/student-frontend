// Types
import type { NotebookView } from '#/shared/types/notebook.types'
import type { NotebooksByTab, NotebookTab } from '../types/notebooks.types'

/*
  Como a página de Cadernos separa e mostra os cadernos (regras de Cadernos,
  §6).
*/

/**
 * Separa os cadernos nas abas (§6.1): os do aluno não resolvidos, os de erros
 * não resolvidos e os resolvidos dos dois tipos. A ordem da API fica: os do
 * aluno do mais recente ao mais antigo, os de erros da semana mais recente à
 * mais antiga.
 *
 * @param notebooks - Os cadernos, como a API devolve.
 * @returns Os cadernos de cada aba.
 */
export function splitNotebooksByTab(notebooks: readonly NotebookView[]): NotebooksByTab {
  const byTab: NotebooksByTab = { mine: [], weekly: [], solved: [] }
  for (const notebook of notebooks) {
    if (notebook.solved) byTab.solved.push(notebook)
    else if (notebook.kind === 'weekly_errors') byTab.weekly.push(notebook)
    else byTab.mine.push(notebook)
  }
  return byTab
}

/**
 * A porcentagem respondida do caderno, para a barra (§6.2).
 *
 * @param notebook - O caderno.
 * @returns De 0 a 100; o caderno vazio dá 0.
 */
export function answeredPercent(
  notebook: Pick<NotebookView, 'questionCount' | 'progress'>,
): number {
  if (notebook.questionCount === 0) return 0
  return Math.round((notebook.progress.answered / notebook.questionCount) * 100)
}

/**
 * O percentual de acerto do caderno (§6.4; D37): as certas sobre as
 * respondidas no caderno, pela última resposta a cada questão, arredondado.
 *
 * @param notebook - O caderno.
 * @returns De 0 a 100, ou `null` sem resposta (a tela mostra "—").
 */
export function accuracyPercent(notebook: Pick<NotebookView, 'progress'>): number | null {
  const { answered, correct } = notebook.progress
  if (answered === 0) return null
  return Math.round((correct / answered) * 100)
}

/**
 * O percentual de recuperadas do caderno de erros (§6.5; D37): as questões
 * acertadas depois do erro sobre as questões do caderno.
 *
 * @param notebook - O caderno.
 * @returns De 0 a 100, ou `null` no caderno do aluno e no caderno vazio.
 */
export function recoveredPercent(
  notebook: Pick<NotebookView, 'questionCount' | 'recoveredCount'>,
): number | null {
  if (notebook.recoveredCount === null || notebook.questionCount === 0) return null
  return Math.round((notebook.recoveredCount / notebook.questionCount) * 100)
}

/**
 * O que o caderno permite (§2.2): o de erros só se resolve e se reinicia.
 *
 * @param notebook - O caderno.
 * @returns As ações liberadas.
 */
export function notebookPermissions(notebook: Pick<NotebookView, 'kind' | 'progress'>): {
  rename: boolean
  remove: boolean
  reset: boolean
} {
  const custom = notebook.kind === 'custom'
  return { rename: custom, remove: custom, reset: notebook.progress.answered > 0 }
}

/**
 * A aba padrão quando o endereço não diz qual (§6.1).
 *
 * @param tab - A aba do endereço.
 * @returns A aba aberta.
 */
export function resolveNotebookTab(tab: NotebookTab | undefined): NotebookTab {
  return tab ?? 'mine'
}
