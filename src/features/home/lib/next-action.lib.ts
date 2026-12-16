// Types
import type { HomeContinueStudying } from '../types/home.types'

/** Os dois caminhos da próxima ação (regras do Início, §4.1). */
export interface NextActionLinks {
  /** A busca de Questões: o assunto, em lista (regras de Questões, §3.11; D36); vazia sem assunto. */
  questions: { topicIds?: string[] }
  /** A busca de Aprendizado: o assunto, com a disciplina aberta (D33); vazia sem resumo nem mapa. */
  learn: { topicId?: string }
}

/**
 * Para onde vão "Resolver questões" e "Estudar" (§4.1 e §4.2): o assunto em
 * que o aluno parou; sem ele, as páginas sem filtro. "Estudar" só leva o
 * assunto quando ele tem resumo ou mapa; sem eles, abre Aprendizado na lista.
 *
 * @param last - Onde o aluno parou, ou `null` sem resposta.
 * @returns As buscas das duas páginas.
 */
export function nextActionLinks(last: HomeContinueStudying | null): NextActionLinks {
  if (!last) return { questions: {}, learn: {} }
  return {
    questions: { topicIds: [last.topicId] },
    learn: last.hasLearn ? { topicId: last.topicId } : {},
  }
}
