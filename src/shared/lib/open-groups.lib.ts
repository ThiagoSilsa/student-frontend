/*
  Os grupos fechados de uma lista (as disciplinas do Aprendizado, D33, e do
  baralho de Flashcards, D45): quais começam abertos e abrir ou fechar um.
  Fica em `shared` para as duas features usarem sem importar uma da outra.
*/

/** Um grupo da lista, com os assuntos dele. */
export type OpenGroup = { id: string; topics: readonly { id: string }[] }

/** O que decide os grupos abertos: o endereço. */
export type OpenGroupsInput = {
  /** Os grupos, na ordem da lista. */
  groups: readonly OpenGroup[]
  /** Os abertos no endereço; `undefined` quando a pessoa ainda não abriu nem fechou nenhum. */
  open: readonly string[] | undefined
  /** O assunto do endereço, se houver. */
  topicId: string | undefined
}

/**
 * Os grupos abertos: os do endereço, quando a pessoa já abriu ou fechou
 * algum; senão, o do assunto do endereço; sem assunto, nenhum. Só entram ids
 * de grupos da lista, na ordem dela.
 *
 * @param input - Os grupos, os abertos e o assunto do endereço.
 * @returns Os ids dos grupos abertos.
 */
export function openGroupIds(input: OpenGroupsInput): string[] {
  const { groups, open, topicId } = input
  if (open !== undefined) {
    const wanted = new Set(open)
    return groups.filter((group) => wanted.has(group.id)).map(({ id }) => id)
  }
  if (topicId === undefined) return []
  const owner = groups.find((group) => group.topics.some((topic) => topic.id === topicId))
  return owner ? [owner.id] : []
}

/**
 * Abre o grupo fechado, ou fecha o aberto, sem mexer nos outros.
 *
 * @param open - Os grupos abertos.
 * @param groupId - O grupo clicado.
 * @returns Os abertos depois do clique.
 */
export function toggleOpenGroup(open: readonly string[], groupId: string): string[] {
  return open.includes(groupId) ? open.filter((id) => id !== groupId) : [...open, groupId]
}
