// Shared lib
import { toCivilDate } from '#/shared/lib/civil-date.lib'

// Types
import type { CustomPeriod, PeriodOption, PeriodRange } from '../types/period-filter.types'

/** Meses cobertos por cada atalho. `tudo` e `custom` não têm meses. */
const MONTHS_BY_PRESET: Record<'month' | '3m' | '6m' | '12m', number> = {
  month: 1,
  '3m': 3,
  '6m': 6,
  '12m': 12,
}

/** Dias cobertos por cada atalho em dias, contando hoje. */
const DAYS_BY_PRESET: Record<'today' | '7d' | '15d' | '30d', number> = {
  today: 1,
  '7d': 7,
  '15d': 15,
  '30d': 30,
}

/**
 * Formata uma data do intervalo personalizado para o botão.
 *
 * É o **dono** da formatação do rótulo: as telas que mostram intervalo (Home,
 * Custos, KPIs) importam daqui em vez de manter a própria conta — o mesmo
 * `04/08/2026` em todas é o que impede o rótulo de divergir entre telas.
 *
 * O ano entra sempre, ao contrário de outras datas curtas do CRM: o intervalo
 * pode atravessar a virada, e `01/02 → 15/01` sem ano parece uma faixa
 * invertida.
 *
 * @param date Data a formatar.
 * @param locale Idioma da interface.
 * @returns Data no formato curto do idioma.
 */
export function formatRangeDate(date: Date, locale = 'pt-BR'): string {
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

/**
 * O primeiro dia do mês `months` meses atrás, contando o mês corrente.
 *
 * É a **aritmética** comum aos recortes de mês das telas: "3 meses" começa no
 * primeiro dia do mês mais antigo, e não no mesmo dia de três meses atrás — um
 * recorte que começasse no dia 19 devolveria dois meses e onze dias, e a conta
 * não bateria com o rótulo.
 *
 * A **política** da janela continua com quem chama, e é o que muda de tela para
 * tela: o quadro manda só o início (o fim é "sem limite superior"), e Home,
 * Custos, KPIs e os disparos fecham a janela no dia da referência. Esta função
 * devolve o dia inicial e nada mais.
 *
 * @param months Meses cobertos, contando o mês corrente.
 * @param reference Data de referência.
 * @returns O primeiro dia do mês mais antigo da janela.
 */
export function startOfMonthsBack(months: number, reference: Date): Date {
  return new Date(reference.getFullYear(), reference.getMonth() - (months - 1), 1)
}

/**
 * Converte a opção do filtro no intervalo civil enviado à API.
 *
 * Nas opções predefinidas o início é o **primeiro dia do mês**, para que o
 * recorte comece num mês inteiro e não num pedaço dele — "3 meses" quer dizer a
 * mesma coisa em todas as telas que usam este controle.
 *
 * O atalho **não tem fim**: o intervalo é `{ from }`, e o `to` ausente quer dizer
 * "sem limite superior" no contrato. Fechá-lo com o "hoje" do navegador mandaria
 * ao backend um dia que não é o da **empresa** — quem está em Manaus às 23h30
 * mandaria "até ontem" para São Paulo, e o recorte perderia os leads criados
 * depois da meia-noite de lá. O fim era também o que envelhecia numa aba aberta
 * que atravessa a meia-noite: resolvido na leitura, o início continua mudando
 * com o mês, e o fim simplesmente não existe para envelhecer.
 *
 * `null` é o recorte sem data, a opção "Tudo": quem não limita a janela não
 * manda data nenhuma, e a tela mostra o que mostrava antes de existir filtro.
 *
 * @param option Opção escolhida no filtro.
 * @param settings Referência, intervalo do calendário e meses do padrão.
 * @returns O recorte em datas civis — só com o início nos atalhos —, ou `null`
 *   quando não há recorte.
 */
export function resolvePeriodRange(
  option: PeriodOption,
  settings: {
    reference?: Date
    /** Intervalo do calendário, usado quando a opção é `custom`. */
    custom?: CustomPeriod | null
    /**
     * Meses do recorte padrão, usado quando o personalizado está pela metade.
     * Ausente, o padrão é "sem data" — o caso de quem abre em "Tudo".
     */
    fallbackMonths?: number
  } = {},
): PeriodRange | null {
  const reference = settings.reference ?? new Date()

  if (option === 'all') {
    return null
  }

  if (option === 'custom') {
    const { from, to } = settings.custom ?? {}

    if (from && to) {
      return { from: toCivilDate(from), to: toCivilDate(to) }
    }

    /*
      Personalizado incompleto — o início escolhido, sem o fim. Acontece
      enquanto o gesto está em curso, e o primeiro clique do calendário é o caso
      típico dele; cai no padrão da tela: é melhor manter os números anteriores
      de pé do que pedir uma janela pela metade.
    */
    return settings.fallbackMonths ? rangeFromMonths(settings.fallbackMonths, reference) : null
  }

  if (option in DAYS_BY_PRESET) {
    const days = DAYS_BY_PRESET[option as keyof typeof DAYS_BY_PRESET]
    // Dias corridos, com hoje: "7 dias" são hoje e os 6 antes. Sem fim, como os outros atalhos.
    return {
      from: toCivilDate(
        new Date(reference.getFullYear(), reference.getMonth(), reference.getDate() - (days - 1)),
      ),
    }
  }

  const months = MONTHS_BY_PRESET[option as keyof typeof MONTHS_BY_PRESET]

  return rangeFromMonths(months, reference)
}

/**
 * Se o período escolhido de fato recorta a lista: qualquer atalho que não seja
 * "Tudo", e o personalizado só com as duas datas.
 *
 * É o que o quadro de pipelines e Contatos contam como filtro em uso (botão,
 * ficha e estado vazio). O personalizado pela metade não recorta
 * (`resolvePeriodRange` devolve `null`), e contá-lo deixaria o botão aceso
 * sobre a lista inteira. Auditoria e Disparos não usam esta regra: lá o
 * personalizado sem datas consulta todo o histórico e continua contando
 * (decisão de 05/11).
 *
 * @param option Opção escolhida no filtro.
 * @param custom Intervalo do calendário, usado quando a opção é `custom`.
 * @returns Se o período recorta.
 */
export function isPeriodApplied(option: PeriodOption, custom: CustomPeriod | null): boolean {
  if (option === 'all') return false
  if (option === 'custom') return Boolean(custom?.from && custom?.to)
  return true
}

/**
 * Recorte de N meses, começando no primeiro dia do mês mais antigo.
 *
 * Devolve **só o início**: o fim de um atalho é "sem limite superior", e não o
 * "hoje" de quem está olhando a tela (ver `resolvePeriodRange`).
 *
 * @param months Meses cobertos, contando o mês corrente.
 * @param reference Data de referência.
 * @returns O recorte em datas civis, com o início.
 */
function rangeFromMonths(months: number, reference: Date): PeriodRange {
  return { from: toCivilDate(startOfMonthsBack(months, reference)) }
}
