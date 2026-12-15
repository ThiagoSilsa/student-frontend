import { describe, expect, it } from 'vitest'

// Lib
import { formatRangeDate, isPeriodApplied, resolvePeriodRange } from './period-filter.lib'

/** 4 de agosto de 2026, no fuso de quem está usando a tela. */
const REFERENCE = new Date(2026, 7, 4)

describe('resolvePeriodRange', () => {
  it('nos atalhos, começa no primeiro dia do mês mais antigo', () => {
    // Mês fechado, e não janela corrida de 90 dias: "3 meses" precisa querer
    // dizer a mesma coisa nas telas que usam este controle.
    expect(resolvePeriodRange('3m', { reference: REFERENCE })).toEqual({ from: '2026-06-01' })
    expect(resolvePeriodRange('6m', { reference: REFERENCE })).toEqual({ from: '2026-03-01' })
    expect(resolvePeriodRange('12m', { reference: REFERENCE })).toEqual({ from: '2025-09-01' })
  })

  it('os atalhos em dias contam hoje e os dias antes, sem fim', () => {
    expect(resolvePeriodRange('today', { reference: REFERENCE })).toEqual({ from: '2026-08-04' })
    expect(resolvePeriodRange('7d', { reference: REFERENCE })).toEqual({ from: '2026-07-29' })
    expect(resolvePeriodRange('15d', { reference: REFERENCE })).toEqual({ from: '2026-07-21' })
    expect(resolvePeriodRange('30d', { reference: REFERENCE })).toEqual({ from: '2026-07-06' })
    expect(resolvePeriodRange('7d', { reference: new Date(2027, 0, 3) })).toEqual({
      from: '2026-12-28',
    })
  })

  it('"Este mês" começa no primeiro dia do mês corrente', () => {
    expect(resolvePeriodRange('month', { reference: REFERENCE })).toEqual({ from: '2026-08-01' })
  })

  it('o atalho resolve só o início: o fim é "sem limite superior"', () => {
    /*
      Fechar o intervalo com o "hoje" do **navegador** mandaria à API um dia que
      não é o da **empresa**: quem está em Manaus às 23h30 mandaria "até ontem"
      para São Paulo, e o recorte perderia os leads criados depois da meia-noite
      de lá. Quem fecha a janela é o servidor, no fuso da empresa (ticket 31).
    */
    const tresMeses = resolvePeriodRange('3m', { reference: REFERENCE })

    expect(tresMeses).toEqual({ from: '2026-06-01' })
    expect(tresMeses?.to).toBeUndefined()
  })

  it('atravessa a virada do ano sem errar o mês', () => {
    expect(resolvePeriodRange('12m', { reference: new Date(2026, 1, 15) })).toEqual({
      from: '2025-03-01',
    })
  })

  it('"Tudo" não manda data nenhuma', () => {
    // É o recorte de partida de quem abre sem janela: a tela mostra o que
    // mostrava antes de existir filtro.
    expect(resolvePeriodRange('all', { reference: REFERENCE })).toBeNull()

    // Nem quando há um intervalo escolhido no calendário por baixo.
    expect(
      resolvePeriodRange('all', {
        reference: REFERENCE,
        custom: { from: new Date(2026, 6, 1), to: new Date(2026, 6, 31) },
      }),
    ).toBeNull()
  })

  it('no personalizado completo, usa o intervalo escolhido', () => {
    expect(
      resolvePeriodRange('custom', {
        reference: REFERENCE,
        custom: { from: new Date(2026, 6, 1), to: new Date(2026, 6, 31) },
      }),
    ).toEqual({ from: '2026-07-01', to: '2026-07-31' })
  })

  it('no personalizado pela metade, cai no padrão da tela', () => {
    // O calendário aberto com o primeiro clique dado: melhor manter os números
    // anteriores de pé do que pedir uma janela pela metade.
    expect(
      resolvePeriodRange('custom', {
        reference: REFERENCE,
        custom: { from: new Date(2026, 6, 1) },
        fallbackMonths: 3,
      }),
    ).toEqual({ from: '2026-06-01' })

    expect(
      resolvePeriodRange('custom', {
        reference: REFERENCE,
        custom: null,
        fallbackMonths: 6,
      }),
    ).toEqual({ from: '2026-03-01' })
  })

  it('o dia da referência não vai para o pedido, nem perto da meia-noite', () => {
    /*
      Este caso prendia o fim do intervalo no dia **local** da referência. O fim
      saiu (ticket 31): quem decide o fim é a empresa, e o navegador não opina.
      O que sobra é o início — o primeiro dia do mês, que não depende da hora —,
      e a referência aqui é de propósito às 23h30, quando uma conversão para UTC
      já estaria no dia seguinte.
    */
    expect(resolvePeriodRange('3m', { reference: new Date(2026, 7, 4, 23, 30) })).toEqual({
      from: '2026-06-01',
    })
  })

  it('sem padrão de meses, o personalizado pela metade fica sem datas', () => {
    // É o caso de quem abre em "Tudo": não há janela anterior para manter.
    expect(
      resolvePeriodRange('custom', {
        reference: REFERENCE,
        custom: { from: new Date(2026, 6, 1) },
      }),
    ).toBeNull()
  })
})

describe('formatRangeDate', () => {
  it('mostra a data no formato curto do idioma de quem chama', () => {
    // É o rótulo do botão do intervalo personalizado: data de tela, com o idioma
    // vindo de fora — nada de data civil aqui.
    expect(formatRangeDate(new Date(2026, 7, 4), 'pt-BR')).toBe('04/08/2026')
    expect(formatRangeDate(new Date(2026, 7, 4), 'en-US')).toBe('08/04/2026')
  })
})

describe('isPeriodApplied', () => {
  it('"Tudo" não recorta, e os atalhos recortam', () => {
    expect(isPeriodApplied('all', null)).toBe(false)
    expect(isPeriodApplied('3m', null)).toBe(true)
    expect(isPeriodApplied('12m', null)).toBe(true)
  })

  it('o personalizado só recorta com as duas datas', () => {
    expect(isPeriodApplied('custom', null)).toBe(false)
    expect(isPeriodApplied('custom', { from: new Date(2026, 8, 1) })).toBe(false)
    expect(
      isPeriodApplied('custom', { from: new Date(2026, 8, 1), to: new Date(2026, 8, 30) }),
    ).toBe(true)
  })
})
