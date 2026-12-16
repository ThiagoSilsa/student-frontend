/**
 * Opções que o controle sabe oferecer. Quem usa escolhe o subconjunto.
 *
 * `all` é a opção sem recorte, e não `tudo`: identificador não é texto de tela —
 * o rótulo ("Tudo"/"All") mora no i18n, e a mesma opção não pode se chamar
 * "tudo" numa tela em inglês.
 *
 * Os atalhos em dias (`today`, `7d`, `15d`, `30d`) contam hoje e os dias
 * antes, corridos, e não meses fechados: servem à tela que pergunta por dias,
 * como a aba por disciplina do Desempenho do aluno.
 */
export const PERIOD_OPTIONS = [
  'all',
  'today',
  '7d',
  '15d',
  '30d',
  'month',
  '3m',
  '6m',
  '12m',
  'custom',
] as const

export type PeriodOption = (typeof PERIOD_OPTIONS)[number]

/**
 * A lista que as telas oferecem quando não pedem outra. "Este mês" (`month`)
 * fica de fora: só a tela em que o mês corrente tem sentido próprio o oferece,
 * como Custos › IA, cujo limite é mensal.
 */
export const PERIOD_PRESETS = [
  'all',
  '3m',
  '6m',
  '12m',
  'custom',
] as const satisfies readonly PeriodOption[]

/** Uma opção da lista padrão: o que o endereço do quadro aceita, por exemplo. */
export type PeriodPreset = (typeof PERIOD_PRESETS)[number]

/**
 * Intervalo escolhido no calendário do período personalizado.
 *
 * Mesma forma do `DateRange` do `react-day-picker`, para o calendário aceitar o
 * valor sem conversão. `from` pode vir indefinido e `to` é opcional porque o
 * intervalo pode estar **pela metade**: o primeiro clique do calendário devolve
 * o mesmo dia dos dois lados, e quem interpreta isso é quem usa o controle —
 * quem quiser um primeiro clique que não feche período guarda a metade (o início
 * pendente) e só grava o par completo (ver `usePeriodSearch`).
 */
export type CustomPeriod = {
  from: Date | undefined
  to?: Date
}

/**
 * O contrato do controle de período.
 *
 * Mora aqui, e não dentro do componente, porque é a parte **pública** dele: quem
 * monta a barra entrega as opções oferecidas e guarda a escolha. O estado é de
 * quem usa — o quadro o guarda no endereço —, e o componente só desenha e avisa
 * a mudança.
 */
export type PeriodFilterProps<TOption extends PeriodOption = PeriodOption> = {
  /**
   * Opções oferecidas, na ordem em que aparecem no seletor. O tipo delas é o
   * do `value` e do `onChange`: a tela que oferece só a lista padrão recebe só
   * opções dela.
   */
  options: readonly TOption[]
  value: TOption
  onChange: (option: TOption) => void
  /** Intervalo do calendário, usado quando a opção é `custom`. */
  customPeriod: CustomPeriod | null
  onCustomPeriodChange: (period: CustomPeriod | undefined) => void
  /**
   * Os dias que o calendário oferece. Sem `to`, o teto é hoje; sem `from`, não
   * há piso. Serve a quem tem começo e fim próprios, como o token da API
   * externa, que só tem uso da criação à revogação.
   */
  bounds?: { from?: Date; to?: Date }
  /**
   * Seletor e botão do intervalo na largura de quem os recebe, como no campo do
   * painel de filtros. Sem isto, o seletor tem a largura fixa da barra.
   */
  fullWidth?: boolean
  /**
   * Como a lista de atalhos abre. `item-aligned` (o padrão) põe a lista por
   * cima do seletor, com a opção escolhida na altura dele; `popper` abre a
   * lista abaixo do seletor, como os demais campos de um modal.
   * @default 'item-aligned'
   */
  selectPosition?: 'item-aligned' | 'popper'
}

/** Props do calendário do período personalizado (`PeriodRangeCalendar`). */
export type PeriodRangeCalendarProps = {
  value: CustomPeriod | null
  onChange: (period: CustomPeriod | undefined) => void
  bounds?: PeriodFilterProps['bounds']
}

/**
 * Recorte enviado à API, em datas civis `AAAA-MM-DD`.
 *
 * O `to` é opcional porque "sem limite superior" é um recorte legítimo: os
 * **atalhos** mandam só o início, e o personalizado manda as duas pontas — ali o
 * intervalo é a escolha da pessoa (ver `resolvePeriodRange`).
 */
export type PeriodRange = {
  from: string
  to?: string
}

/** Props da ficha do período em uso (`PeriodFilterChip`). */
export type PeriodFilterChipProps = {
  label: string
  value: PeriodPreset
  customPeriod: CustomPeriod
  onChange: (option: PeriodPreset) => void
  onCustomPeriodChange: (period: CustomPeriod | undefined) => void
  /** Tira o recorte, que volta a "Tudo". */
  onRemove: () => void
}

/** O que o endereço guarda do período: o atalho e, no personalizado, as datas civis. */
export type PeriodSearch = {
  period?: PeriodPreset
  createdFrom?: string
  createdTo?: string
}

/** O que `usePeriodSearch` recebe: o endereço e quem o escreve. */
export type PeriodSearchParams = {
  search: PeriodSearch
  updateSearch: (patch: PeriodSearch) => void
}

/** O período em vigor, o recorte que vai à API e os handlers do seletor e do calendário. */
export type UsePeriodSearchResult = {
  period: PeriodPreset
  customPeriod: CustomPeriod
  /** As datas civis do recorte, ou `null` em "Tudo" e no personalizado pela metade. */
  range: PeriodRange | null
  handlePeriodChange: (next: PeriodPreset) => void
  handleCustomPeriodChange: (range: CustomPeriod | undefined) => void
  /** Esquece o início de um intervalo pela metade (ao limpar ou trocar de tela). */
  resetPendingRange: () => void
}
