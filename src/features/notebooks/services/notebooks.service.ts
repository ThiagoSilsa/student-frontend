// Controller
import baseController from '#/shared/controller/base.controller'

// Shared schemas
import { notebookListSchema, notebookViewSchema } from '#/shared/schemas/notebook.schema'

// Types
import type { NotebookList, NotebookView } from '#/shared/types/notebook.types'

/** O caminho de um caderno, com o id escapado. */
const notebookPath = (notebookId: string) => `/notebooks/${encodeURIComponent(notebookId)}`

/** Cadernos: listar e organizar (regras de Cadernos). Não conhece React. */
class NotebooksService {
  /**
   * Os cadernos dos dois tipos e os erros da semana em andamento (§5.6 e §6).
   *
   * @returns A lista.
   */
  async list(): Promise<NotebookList> {
    return notebookListSchema.parse(
      await baseController.makeRequest({ endpoint: '/notebooks', method: 'GET' }),
    )
  }

  /**
   * Cria um caderno vazio, para encher questão a questão (§3.2).
   *
   * @param name - O nome.
   * @returns O caderno criado.
   */
  async createEmpty(name: string): Promise<NotebookView> {
    return notebookViewSchema.parse(
      await baseController.makeRequest({
        endpoint: '/notebooks',
        method: 'POST',
        body: { source: 'manual', name, questionIds: [] },
      }),
    )
  }

  /**
   * Renomeia o caderno do aluno (§3.3).
   *
   * @param notebookId - O caderno.
   * @param name - O nome novo.
   * @returns O caderno.
   */
  async rename(notebookId: string, name: string): Promise<NotebookView> {
    return notebookViewSchema.parse(
      await baseController.makeRequest({
        endpoint: notebookPath(notebookId),
        method: 'PATCH',
        body: { name },
      }),
    )
  }

  /**
   * Apaga o caderno do aluno; as respostas ficam no histórico (§3.3).
   *
   * @param notebookId - O caderno.
   */
  async remove(notebookId: string): Promise<void> {
    await baseController.makeRequest({ endpoint: notebookPath(notebookId), method: 'DELETE' })
  }

  /**
   * Reinicia o caderno: o progresso volta a zero (§4.5).
   *
   * @param notebookId - O caderno.
   * @returns O caderno.
   */
  async reset(notebookId: string): Promise<NotebookView> {
    return notebookViewSchema.parse(
      await baseController.makeRequest({
        endpoint: `${notebookPath(notebookId)}/reset`,
        method: 'POST',
      }),
    )
  }
}

const notebooksService = new NotebooksService()
export default notebooksService
