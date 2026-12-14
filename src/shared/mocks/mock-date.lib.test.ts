import { describe, expect, it } from 'vitest'

import { isCivilDate, toCivilDate } from '#/shared/lib/civil-date.lib'

import {
  anchorDemoClock,
  demoNow,
  isoDaysBefore,
  minutesBeforeDemo,
  toCivilDateKey,
} from './mock-date.lib'

describe('isoDaysBefore', () => {
  it('subtrai dias da referência e devolve em ISO', () => {
    expect(isoDaysBefore(new Date('2026-09-08T12:00:00.000Z'), 3)).toBe('2026-09-05T12:00:00.000Z')
  })

  it('soma dias quando o deslocamento é negativo (futuro)', () => {
    expect(isoDaysBefore(new Date('2026-09-08T12:00:00.000Z'), -2)).toBe('2026-09-10T12:00:00.000Z')
  })

  it('devolve a própria referência com zero dias', () => {
    const reference = new Date('2026-09-08T23:30:00.000Z')
    expect(isoDaysBefore(reference, 0)).toBe(reference.toISOString())
  })
})

describe('toCivilDateKey', () => {
  it('devolve o dia civil em AAAA-MM-DD', () => {
    expect(toCivilDateKey(new Date(2026, 0, 9))).toBe('2026-01-09')
  })

  it('preenche mês e dia com zero à esquerda', () => {
    expect(toCivilDateKey(new Date(2026, 8, 5))).toBe('2026-09-05')
  })

  /*
    À noite, em fuso a oeste de Greenwich, o dia em UTC já virou enquanto o dia
    local não — e é o dia local que a tela recorta e agrupa.
  */
  it('não rola para o dia seguinte à noite', () => {
    expect(toCivilDateKey(new Date(2026, 8, 9, 22, 0))).toBe('2026-09-09')
  })

  it('aceita o ISO que a API devolve', () => {
    const instante = new Date(2026, 8, 9, 10, 0).toISOString()
    expect(toCivilDateKey(instante)).toBe('2026-09-09')
  })

  /*
    A demonstração e o endereço passam pelo **mesmo** dono: esta função só
    coage o texto, e a conta é `toCivilDate`, que é o irmão de `isCivilDate`.
    Enquanto ela tinha conta própria, o mundo demo podia discordar do produto
    sobre que dia um lead é — e o recorte da demonstração era justamente o que
    comparava as duas. O ida e volta prende as duas pontas.
  */
  it('converte com o mesmo dono que valida as datas do endereço', () => {
    const instantes = [
      new Date(2026, 0, 1, 0, 0).toISOString(),
      new Date(2026, 8, 9, 22, 0).toISOString(),
      new Date(2026, 11, 31, 23, 59).toISOString(),
    ]

    for (const instante of instantes) {
      const dia = toCivilDateKey(instante)

      expect(dia).toBe(toCivilDate(new Date(instante)))
      expect(isCivilDate(dia)).toBe(true)
    }
  })
})

describe('o relógio da demonstração', () => {
  /*
    A âncora é uma só para o mundo inteiro: quem lê o relógio depois de uma
    semeadura recebe o instante daquela semeadura, e não a hora de cada chamada.
  */
  it('a semeadura ancora o relógio, e as horas saem da âncora', () => {
    anchorDemoClock(new Date('2026-09-09T12:00:00.000Z'))

    expect(demoNow().toISOString()).toBe('2026-09-09T12:00:00.000Z')
    expect(minutesBeforeDemo(90)).toBe('2026-09-09T10:30:00.000Z')
    expect(minutesBeforeDemo(0)).toBe('2026-09-09T12:00:00.000Z')
  })

  it('re-ancorar move o mundo inteiro, e nada mais muda', () => {
    anchorDemoClock(new Date('2026-09-09T12:00:00.000Z'))
    const primeiro = minutesBeforeDemo(60)

    anchorDemoClock(new Date('2026-10-01T08:00:00.000Z'))

    expect(minutesBeforeDemo(60)).toBe('2026-10-01T07:00:00.000Z')
    expect(minutesBeforeDemo(60)).not.toBe(primeiro)
    // O **intervalo** entre dois horários não depende da âncora.
    expect(
      new Date(minutesBeforeDemo(60)).getTime() - new Date(minutesBeforeDemo(0)).getTime(),
    ).toBe(-60 * 60_000)
  })

  it('sem âncora explícita, o instante é o do carregamento', () => {
    // A âncora nasce no carregamento do módulo: nunca é `undefined` nem sorteada.
    expect(Number.isFinite(demoNow().getTime())).toBe(true)
  })
})
