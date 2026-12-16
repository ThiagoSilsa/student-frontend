import { describe, expect, it } from 'vitest'

import { nextActionLinks } from './next-action.lib'

const LAST = {
  topicId: '11111111-1111-4111-8111-111111111111',
  topicName: 'Crase',
  disciplineName: 'Língua Portuguesa',
  answeredAt: '2026-12-17T10:00:00Z',
  hasLearn: true,
}

describe('nextActionLinks', () => {
  it('leva os dois caminhos para o assunto em que o aluno parou (regras do Início, §4.1)', () => {
    expect(nextActionLinks(LAST)).toEqual({
      questions: { topicIds: [LAST.topicId] },
      learn: { topicId: LAST.topicId },
    })
  })

  it('abre Aprendizado na lista quando o assunto não tem resumo nem mapa', () => {
    expect(nextActionLinks({ ...LAST, hasLearn: false }).learn).toEqual({})
  })

  it('sem resposta, abre as duas páginas sem filtro', () => {
    expect(nextActionLinks(null)).toEqual({ questions: {}, learn: {} })
  })
})
