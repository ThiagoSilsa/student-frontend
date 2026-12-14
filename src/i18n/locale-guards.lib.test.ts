import { describe, expect, it } from 'vitest'

import { findCallsWithoutParams, findDuplicateKeys, findPlaceholders } from './locale-guards.lib'

describe('findDuplicateKeys', () => {
  it('não acusa nada num arquivo sem repetição', () => {
    expect(
      findDuplicateKeys('{\n  "title": "Home",\n  "filters": { "unit": "Unidade" }\n}'),
    ).toEqual([])
  })

  it('acusa a chave repetida no mesmo objeto', () => {
    const arquivo = '{\n  "calendar": { "a": "1" },\n  "calendar": { "b": "2" }\n}'

    expect(findDuplicateKeys(arquivo)).toEqual(['"calendar" (linha 3)'])
  })

  it('acusa a repetição dentro de um objeto aninhado', () => {
    const arquivo = '{\n  "filters": {\n    "unit": "Unidade",\n    "unit": "Unidades"\n  }\n}'

    expect(findDuplicateKeys(arquivo)).toEqual(['"unit" (linha 4)'])
  })

  /* A mesma chave em objetos diferentes é o normal de um catálogo: dois cards
     têm `title`, e flagrar isso encheria o relatório de falso positivo. */
  it('não acusa a mesma chave em objetos diferentes', () => {
    const arquivo = '{\n  "a": { "title": "Um" },\n  "b": { "title": "Dois" }\n}'

    expect(findDuplicateKeys(arquivo)).toEqual([])
  })

  it('não acusa a mesma chave em itens diferentes de um array', () => {
    const arquivo = '{\n  "steps": [{ "name": "Um" }, { "name": "Dois" }]\n}'

    expect(findDuplicateKeys(arquivo)).toEqual([])
  })

  it('atravessa chave com escape sem se perder', () => {
    const arquivo = '{\n  "a\\"b": "1",\n  "outra": "2"\n}'

    expect(findDuplicateKeys(arquivo)).toEqual([])
  })
})

describe('findPlaceholders', () => {
  it('lê os nomes entre chaves duplas', () => {
    expect(findPlaceholders('{{count}} unidades')).toEqual(['count'])
    expect(findPlaceholders('A partir de {{date}}.')).toEqual(['date'])
    expect(findPlaceholders('Olá, {{name}} e {{total}}')).toEqual(['name', 'total'])
  })

  it('é vazio quando não há placeholder', () => {
    expect(findPlaceholders('Unidades selecionadas')).toEqual([])
  })

  /*
    Variável de modelo de mensagem é conteúdo literal — exibida como está no
    preview e no editor — e não pede valor nenhum na chamada.
  */
  it('ignora a variável de modelo de mensagem, que é maiúscula', () => {
    expect(findPlaceholders('Você será atendido em breve pela {{UNIT}}.')).toEqual([])
    expect(findPlaceholders('{{LEAD_NAME}}, Temos uma oportunidade')).toEqual([])
    expect(findPlaceholders('Use {{ }} nas mensagens para inserir estas variáveis.')).toEqual([])
  })
})

describe('findCallsWithoutParams', () => {
  it('acha a chamada de um argumento só e o namespace do arquivo', () => {
    const arquivo =
      "const { t } = useTranslation('home')\nconst label = t('filters.selected-units')\n"

    expect(findCallsWithoutParams(arquivo)).toEqual([
      { key: 'filters.selected-units', namespaces: ['home'], line: 2, file: '' },
    ])
  })

  it('ignora a chamada que passa parâmetros', () => {
    const arquivo = "const { t } = useTranslation('home')\nt('subtitle.units', { count: 2 })\n"

    expect(findCallsWithoutParams(arquivo)).toEqual([])
  })
})
