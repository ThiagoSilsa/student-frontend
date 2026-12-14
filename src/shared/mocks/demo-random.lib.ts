/**
 * Variação determinística para as libs que fabricam o mundo da demonstração.
 *
 * O histórico do aluno demo e o dos alunos fictícios precisam parecer
 * variados (taxas de acerto diferentes, dias sem estudo), mas a regra do
 * mecanismo continua valendo: **nada sorteia valor** (README de `shared/mocks`).
 * Por isso a variação sai de um gerador com semente fixa: o mesmo nome de
 * semente dá a mesma sequência em qualquer carregamento, e a tela não muda de
 * forma entre um render e outro.
 */

/**
 * Hash FNV-1a de 32 bits de um texto.
 *
 * @param text - Texto de origem.
 * @param basis - Base do hash, para tirar valores independentes do mesmo texto.
 * @returns Inteiro sem sinal de 32 bits.
 */
export function hashText(text: string, basis = 0x811c9dc5): number {
  let hash = basis >>> 0
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash >>> 0
}

/** Gerador com semente: cada chamada devolve o próximo número em [0, 1). */
export type SeededRandom = () => number

/**
 * Gerador pseudoaleatório (mulberry32) com semente tirada de um nome.
 *
 * @param seed - Nome da semente, como `'historico:aluno-demo'`.
 * @returns Função que devolve o próximo número em [0, 1).
 */
export function seededRandom(seed: string): SeededRandom {
  let state = hashText(seed)
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Inteiro em [min, max], dos dois lados.
 *
 * @param random - Gerador.
 * @param min - Menor valor.
 * @param max - Maior valor.
 * @returns Inteiro no intervalo.
 */
export function randomInt(random: SeededRandom, min: number, max: number): number {
  return min + Math.floor(random() * (max - min + 1))
}

/**
 * Id determinístico no formato UUID (versão 5, variante RFC), derivado de um nome.
 *
 * Não é o UUID v5 da RFC (que pede SHA-1): é o mesmo formato, com os bits
 * tirados de quatro hashes FNV do nome. Basta para o que a demonstração
 * fabrica na hora (simulados, comentários, respostas), que precisa de id
 * estável e válido nos schemas, e não de compatibilidade com outro sistema.
 *
 * @param name - Nome único do item, como `'simulado:<curso>:1'`.
 * @returns Id no formato `xxxxxxxx-xxxx-5xxx-yxxx-xxxxxxxxxxxx`.
 */
export function demoUuid(name: string): string {
  const hex = [0x811c9dc5, 0x01234567, 0x89abcdef, 0x0badc0de]
    .map((basis) => hashText(name, basis).toString(16).padStart(8, '0'))
    .join('')
  const variant = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16)
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20, 32)}`
}
