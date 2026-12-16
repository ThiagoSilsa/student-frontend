// Types
import type { HomeCourse } from '../types/home.types'

/**
 * O salário em reais, no idioma da tela (regras do Início, §2.3).
 *
 * @param cents - O salário em centavos.
 * @param locale - O idioma da tela.
 * @returns O valor com a moeda ("R$ 3.872,27").
 */
export function formatSalary(cents: number, locale: string): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' }).format(cents / 100)
}

/**
 * Se o curso mostra o card "Datas importantes" (§2.5 e §2.7): só o concurso.
 *
 * @param course - O curso do Início.
 * @returns `true` num concurso.
 */
export function showsImportantDates(course: Pick<HomeCourse, 'kind'>): boolean {
  return course.kind === 'contest'
}
