/** Palavras curtas que não entram nas iniciais ("RL e Informática" → "RI"). */
const SKIPPED_WORDS = new Set(['e', 'de', 'da', 'do', 'das', 'dos', 'and', 'of'])

/**
 * As iniciais de um curso, para o selo do seletor (regras de cursos e recorte,
 * §5.6): a primeira letra das duas primeiras palavras que contam.
 *
 * @param name - O nome curto do curso.
 * @returns Uma ou duas letras maiúsculas; `?` sem nome.
 */
export function courseInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => word && !SKIPPED_WORDS.has(word.toLowerCase()))
  const initials = words
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
  return initials ? initials.toLocaleUpperCase('pt-BR') : '?'
}
