/**
 * Fabricação de pessoas e textos fictícios para os mocks de domínio.
 *
 * Vive em `shared/mocks` (e não dentro de uma feature) porque mais de uma
 * feature compõe pessoas com estas funções (ranking, comentários). Os nomes
 * saem do catálogo transversal `DEMO_PEOPLE`, para que o "mundo" demo seja
 * coerente entre telas.
 *
 * **Nada aqui sorteia valor.** Com `Math.random()` a tela mudaria de forma a
 * cada render; tudo é derivado do índice.
 */

// Catálogo transversal de pessoas demo
import { DEMO_PEOPLE } from './mock-accounts/demo-accounts'

/**
 * Texto sem acento, sem caixa e sem borda em branco — a mesma normalização que
 * o backend aplica na busca por nome (`unaccent(...) ILIKE unaccent(...)`).
 *
 * Mora no módulo de fabricação de pessoas porque as listas fabricadas buscam
 * por nome com ela, e as duas pontas da comparação precisam da **mesma**
 * normalização: um lado normalizado e outro não nunca casaria com
 * 'Rematrícula' digitado com acento.
 *
 * @param value - Texto cru.
 * @returns Texto comparável.
 */
export function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

/**
 * E-mail fictício derivado do nome, sem acento e sem espaço.
 *
 * O domínio `exemplo.com.br` não existe, de propósito: nenhuma captura de tela
 * expõe contato real nem sugere que algo foi enviado.
 *
 * @param name - Nome da pessoa.
 * @returns Endereço fictício.
 */
export function mockEmail(name: string): string {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '')

  return `${slug}@exemplo.com.br`
}

/**
 * Pessoa fictícia na posição pedida, girando o catálogo quando ele acaba.
 *
 * O desempate das voltas seguintes é um número **antes da arroba**, e não um
 * sufixo no nome: passar `'Ana Souza 2'` por `mockEmail` transformaria o dígito
 * em separador, e as voltas 2 e 3 devolveriam o mesmo endereço.
 *
 * @param index - Posição.
 * @returns Nome e e-mail.
 */
export function mockPerson(index: number): { name: string; email: string } {
  const name = DEMO_PEOPLE[index % DEMO_PEOPLE.length]

  // O desempate entra só depois da primeira volta, para que listas enxutas
  // tenham endereços limpos e as de volume não repitam nenhum.
  const cycle = Math.floor(index / DEMO_PEOPLE.length)
  const address = mockEmail(name)
  const email = cycle === 0 ? address : address.replace('@', `${cycle + 1}@`)

  return { name, email }
}
