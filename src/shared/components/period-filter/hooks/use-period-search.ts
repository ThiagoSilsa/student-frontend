// React
import { useCallback, useMemo, useState } from 'react'

// Shared lib
import { fromCivilDate, toCivilDate } from '#/shared/lib/civil-date.lib'

// Lib
import { resolvePeriodRange } from '../lib/period-filter.lib'

// Types
import type {
  CustomPeriod,
  PeriodPreset,
  PeriodSearchParams,
  UsePeriodSearchResult,
} from '../types/period-filter.types'

/**
 * O período de uma tela que guarda a escolha no endereço, como o quadro de
 * pipelines e Contatos: `period` com o atalho e, no personalizado,
 * `createdFrom`/`createdTo` com as datas civis.
 *
 * A escolha mora no endereço, e o intervalo é resolvido a cada render: quem
 * abrir o link na semana que vem lê "3 meses" como três meses daquele dia, e não
 * a janela de hoje. Ausente, o recorte é "Tudo".
 *
 * O início de um intervalo que ainda não fechou mora aqui, e não no endereço,
 * porque é estado de um gesto em curso. Sem ele, o calendário não teria como
 * saber que o primeiro clique já aconteceu: o par que o `react-day-picker`
 * devolve naquele clique vem com o mesmo dia dos dois lados, igual a um período
 * de um dia escolhido de propósito. É este estado que desempata (ver
 * `handleCustomPeriodChange`).
 *
 * @param params - O endereço e quem o escreve.
 * @returns A escolha, o intervalo do calendário, o recorte a mandar à API e os
 *   handlers do seletor e do calendário.
 */
export function usePeriodSearch({
  search,
  updateSearch,
}: PeriodSearchParams): UsePeriodSearchResult {
  const period: PeriodPreset = search.period ?? 'all'

  const [pendingRangeStart, setPendingRangeStart] = useState<Date | null>(null)

  const customPeriod = useMemo<CustomPeriod>(
    () => ({
      // O endereço manda: um par completo nele é a escolha feita, e o pendente
      // só aparece enquanto ela não existe.
      from: search.createdFrom
        ? fromCivilDate(search.createdFrom)
        : (pendingRangeStart ?? undefined),
      to: search.createdTo ? fromCivilDate(search.createdTo) : undefined,
    }),
    [search.createdFrom, search.createdTo, pendingRangeStart],
  )

  const handlePeriodChange = useCallback(
    (next: PeriodPreset) => {
      // A escolha deixou de ser a personalizada: o gesto em curso vai junto com
      // as datas que o endereço perde, e voltar para "personalizado" começa do
      // zero, sem um início pendente que ninguém escolheu de novo.
      setPendingRangeStart(null)

      updateSearch({
        // "Tudo" é o endereço sem período: escolher "Tudo", tirar a ficha e
        // "Limpar filtros" deixam o mesmo endereço.
        period: next === 'all' ? undefined : next,
        // Sair do personalizado descarta as datas dele: o endereço guarda a
        // escolha, e não um intervalo que a escolha atual não usa.
        ...(next === 'custom' ? {} : { createdFrom: undefined, createdTo: undefined }),
      })
    },
    [updateSearch],
  )

  /**
   * Recebe cada clique do calendário e decide o que vai para o endereço.
   *
   * O primeiro clique de um intervalo não fecha período. O `react-day-picker`,
   * em `mode="range"` e sem `min`, devolve naquele clique o mesmo dia nos dois
   * lados do par. Gravá-lo deixaria o endereço com `createdFrom === createdTo`,
   * a tela recarregando com uma janela de um dia (quase sempre vazia) e o
   * segundo clique corrigindo logo depois. O par só vai para o endereço quando
   * existe de verdade; até lá o dia clicado fica pendente, e é ele que o
   * calendário recebe como início.
   *
   * Clicar o mesmo dia duas vezes fecha um período de um dia: o segundo clique
   * chega com o início pendente igual a ele, e é isso que distingue o dia único
   * do primeiro clique. Estreitar um intervalo já gravado até um dia só também
   * funciona num clique, porque o par no endereço diz que aquele dia já era uma
   * borda escolhida, e não o começo de um gesto.
   */
  const handleCustomPeriodChange = useCallback(
    (range: CustomPeriod | undefined) => {
      const { from, to } = range ?? {}

      // Sem dia nenhum o calendário foi limpo (o mesmo dia clicado dentro de um
      // intervalo de um dia só). O recorte sai do endereço, e a escolha
      // continua "personalizado", à espera do próximo clique.
      if (!from) {
        setPendingRangeStart(null)
        updateSearch({ createdFrom: undefined, createdTo: undefined })
        return
      }

      const sameDay = to !== undefined && toCivilDate(to) === toCivilDate(from)
      const alreadyBounded = search.createdFrom !== undefined && search.createdTo !== undefined

      /*
        Gesto em curso, em duas formas: o par veio sem o fim, ou voltou com o
        mesmo dia dos dois lados sem que houvesse início pendente nem borda já
        gravada (o primeiro clique de uma escolha nova). Nenhuma das duas é
        escolha, e nenhuma escreve no endereço.
      */
      if (to === undefined || (sameDay && !pendingRangeStart && !alreadyBounded)) {
        setPendingRangeStart(from)
        return
      }

      setPendingRangeStart(null)
      updateSearch({ createdFrom: toCivilDate(from), createdTo: toCivilDate(to) })
    },
    [pendingRangeStart, search.createdFrom, search.createdTo, updateSearch],
  )

  const resetPendingRange = useCallback(() => setPendingRangeStart(null), [])

  /*
    O recorte que vai à API, resolvido na leitura e nunca guardado: a janela
    sai da escolha ("3 meses") e do dia de hoje, e um valor memoizado continuaria
    pedindo a janela de ontem numa página aberta depois da meia-noite.

    Sem `fallbackMonths`: no personalizado pela metade não há janela anterior a
    manter, e a tela fica sem data, que é o recorte de partida dela. É o estado
    do primeiro clique, e ele dura o gesto: a tela continua mostrando tudo até o
    intervalo fechar, em vez de piscar uma janela de um dia.
  */
  const range = resolvePeriodRange(period, { custom: customPeriod })

  return {
    period,
    customPeriod,
    range,
    handlePeriodChange,
    handleCustomPeriodChange,
    resetPendingRange,
  }
}
