/**
 * Datas relativas para os mocks de domínio.
 *
 * `isoDaysBefore` vive em `shared/mocks` (e não dentro de uma feature) porque
 * os builders de templates, campanhas e sequências — features diferentes —
 * derivam `createdAt`/`scheduledAt` dela (08.1). Os deslocamentos são sempre
 * em UTC (milissegundos), o mesmo formato ISO que a API devolve.
 *
 * **Dois relógios, e só dois** (glossário, "Relógio da demonstração"; ADR 0001 §6):
 *
 * - a **âncora** (`anchorDemoClock`/`demoNow`) data a **semeadura** — o mundo nasce
 *   datado por ela, e dela saem `minutesBeforeDemo`/`minutesAfterDemo`;
 * - o **relógio real** (`realNowIso`) data a **escrita da sessão** — o que o
 *   apresentador acabou de fazer precisa aparecer como "agora", e não como "40
 *   minutos atrás".
 *
 * **Nada aqui sorteia valor.** Com `Math.random()` a tela mudaria de forma a
 * cada render; tudo é derivado da referência.
 */

// Shared lib
import { toCivilDate } from '#/shared/lib/civil-date.lib'

/** Um dia em milissegundos. */
const DAY_MS = 24 * 60 * 60 * 1000

/** Um minuto em milissegundos. */
const MINUTE_MS = 60_000

/**
 * Âncora do relógio da demonstração.
 *
 * Nasce no **carregamento do módulo** (o instante em que a demonstração abre) e é
 * replantada por `anchorDemoClock`, que cada semeadura chama: assim o mundo que a
 * tela lê é sempre o do último build, e um teste consegue congelar o relógio.
 */
let anchor: Date = new Date()

/**
 * Ancora o relógio da demonstração.
 *
 * Chamado no **início de cada semeadura**: o mundo demo nasce fresco, com horas
 * recentes, e a sessão inteira enxerga o mesmo instante — duas leituras seguidas
 * descrevem a mesma forma. Sem isto, a janela de atendimento de 24h nascia
 * fechada em todas as conversas (a semeadura estava presa a um dia fixo) e o
 * apresentador não conseguia escrever no chat.
 *
 * O custo é aceito e está no glossário: as **datas** exibidas acompanham o dia da
 * apresentação, então deixam de ser comparáveis entre dias diferentes. Dentro da
 * mesma sessão, nada muda.
 *
 * @param reference - Instante da âncora (padrão: agora).
 */
export function anchorDemoClock(reference: Date = new Date()): void {
  anchor = reference
}

/**
 * O instante da demonstração.
 *
 * @returns A âncora do carregamento, ou a que a última semeadura plantou.
 */
export function demoNow(): Date {
  return anchor
}

/**
 * O instante **real**, para as escritas da sessão.
 *
 * É o outro relógio: a âncora data a **semeadura**, e nada que a sessão escreve
 * pode usar a mesma referência — quem registra uma tentativa de contato agora
 * precisa aparecer como "agora", e não como a hora do carregamento. O helper é
 * único para que a regra seja conferível: nenhum mock de escrita cria o próprio
 * `new Date().toISOString()` (há guarda de texto para isso).
 *
 * @returns O instante real, em ISO.
 */
export function realNowIso(): string {
  return new Date().toISOString()
}

/**
 * O **dia civil de hoje**, pelo relógio real.
 *
 * É a terceira forma do mesmo instante — as outras duas são `realNowIso` (o
 * carimbo da escrita) e `toCivilDateKey` (o dia de um instante qualquer) —, e mora
 * aqui pelo mesmo motivo que elas: quem precisa do **dia** de hoje (uma janela
 * civil, um estado que vira de um dia para o outro) não pode criar o próprio
 * `new Date()` e esconder a regra.
 *
 * A âncora **não** serve para isto: ela é o instante da semeadura, e quem mede
 * "hoje" tem de medir o hoje de quem está olhando.
 *
 * @returns Ex.: `2026-09-21`.
 */
export function realTodayCivil(): string {
  return toCivilDateKey(new Date())
}

/**
 * Timestamp ISO de `minutes` antes do instante da demonstração.
 *
 * @param minutes - Minutos a subtrair.
 * @returns Data em ISO.
 */
export function minutesBeforeDemo(minutes: number): string {
  return new Date(demoNow().getTime() - minutes * MINUTE_MS).toISOString()
}

/**
 * Timestamp ISO de `minutes` **depois** do instante da demonstração.
 *
 * É o lado do futuro da âncora: o que a semeadura promete para frente (um
 * adiamento que ainda vai vencer) sem cravar data de calendário — uma data fixa
 * vencia em qualquer apresentação que não fosse a do dia em que foi escrita.
 *
 * @param minutes - Minutos a somar.
 * @returns Data em ISO.
 */
export function minutesAfterDemo(minutes: number): string {
  return new Date(demoNow().getTime() + minutes * MINUTE_MS).toISOString()
}

/**
 * Deslocamento em dias a partir da referência, já em texto ISO.
 *
 * @param reference - Data base.
 * @param days - Dias a subtrair; negativo joga para o futuro.
 * @returns Data em ISO.
 */
export function isoDaysBefore(reference: Date, days: number): string {
  return new Date(reference.getTime() - days * DAY_MS).toISOString()
}

/**
 * O dia civil de um instante, no formato `AAAA-MM-DD`.
 *
 * Aceita o instante como texto porque é assim que ele chega do mundo demo (o
 * `createdAt` da API), e a conta é a do **dono**, `toCivilDate` — aqui só mora a
 * coerção. Antes, esta função refazia a conta inteira: eram duas contas iguais
 * para o mesmo dia, uma usada pela demonstração e outra pelo produto, e a
 * próxima correção de borda teria de ser feita duas vezes.
 *
 * O dono **não** ganhou o parâmetro `Date | string`: o tipo dele é a guarda que
 * impede passar o texto de uma data civil (`AAAA-MM-DD`) para uma função que lê
 * partes locais. `new Date('2026-01-01')` é meia-noite em **UTC**, e num fuso
 * negativo devolveria 31 de dezembro — a armadilha que o dono existe para
 * evitar. Quem precisa aceitar texto é quem recebe instante, e é aqui.
 *
 * @param value - Data ISO, ou `Date`.
 * @returns Ex.: `2026-09-09`.
 */
export function toCivilDateKey(value: Date | string): string {
  return toCivilDate(typeof value === 'string' ? new Date(value) : value)
}
