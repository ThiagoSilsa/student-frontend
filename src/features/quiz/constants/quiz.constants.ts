/** As letras das opções do quiz de escolher (regras de Quiz, §5.4): até 5. */
export const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const

/** Os códigos de recusa de um quiz que não está no curso ativo (§2.3). */
export const QUIZ_UNAVAILABLE_CODES: readonly string[] = [
  'QUIZ_FORA_DO_CURSO',
  'QUIZ_NAO_ENCONTRADO',
]
