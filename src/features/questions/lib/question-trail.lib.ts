// Types
import type { QuestionToSolve } from '../types/questions.types'

/**
 * Os outros assuntos da questão, como o cabeçalho os escreve (regras de
 * Questões, §4.14): "assunto › subassunto", com a disciplina na frente quando
 * não é a do assunto principal.
 *
 * @param question - A questão, com a trilha principal e os outros assuntos.
 * @returns Um texto por assunto a mais; vazio na questão de um assunto só.
 */
export function otherTopicLabels(
  question: Pick<QuestionToSolve, 'discipline' | 'otherTopics'>,
): string[] {
  return question.otherTopics.map((other) =>
    [
      other.discipline.id === question.discipline.id ? null : other.discipline.name,
      other.topic.name,
      other.subtopic?.name ?? null,
    ]
      .filter((item): item is string => item !== null)
      .join(' › '),
  )
}
