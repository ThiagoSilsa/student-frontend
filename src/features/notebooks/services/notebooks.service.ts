// Controller
import baseController from '#/shared/controller/base.controller'

// Shared schemas
import {
  notebookDetailSchema,
  notebookListSchema,
  notebookViewSchema,
} from '#/shared/schemas/notebook.schema'

// Schemas
import { notebookErrorsSchema } from '../schemas/notebook-errors.schema'

// Types
import type { NotebookDetail, NotebookList, NotebookView } from '#/shared/types/notebook.types'
import type { NotebookErrors } from '../types/notebooks.types'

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
   * Um caderno, com as questões na ordem dele (§4).
   *
   * @param notebookId - O caderno.
   * @returns O caderno.
   */
  async get(notebookId: string): Promise<NotebookDetail> {
    return notebookDetailSchema.parse(
      await baseController.makeRequest({ endpoint: notebookPath(notebookId), method: 'GET' }),
    )
  }

  /**
   * As questões do caderno de erros, da mais errada à menos errada, com o
   * assunto de cada uma contado no curso (§5.7 e §5.9).
   *
   * @param notebookId - O caderno de erros.
   * @param courseId - O curso ativo, em que "Resolver o assunto" conta as questões, ou `null` sem curso.
   * @returns As questões na ordem das mais erradas.
   */
  async errors(notebookId: string, courseId: string | null): Promise<NotebookErrors> {
    // Sem curso ativo, o caderno (global) vem sem as contas do curso.
    const query = courseId === null ? '' : `?${new URLSearchParams({ courseId })}`
    return notebookErrorsSchema.parse(
      await baseController.makeRequest({
        endpoint: `${notebookPath(notebookId)}/errors${query}`,
        method: 'GET',
      }),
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
