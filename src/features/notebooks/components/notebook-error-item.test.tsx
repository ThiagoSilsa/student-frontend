import { beforeAll, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import i18n from '#/i18n'

import { NotebookErrorItem } from './notebook-error-item'

import type { NotebookErrorItem as Item } from '../types/notebooks.types'

/** O Link vira uma âncora com o caminho e o endereço, para o teste ler o destino. */
vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    search,
    params,
    ...rest
  }: {
    children: React.ReactNode
    to: string
    search?: Record<string, unknown>
    params?: Record<string, string>
  }) => {
    const path = Object.entries(params ?? {}).reduce(
      (current, [key, value]) => current.replace('$' + key, value),
      to,
    )
    const query = new URLSearchParams(
      Object.entries(search ?? {}).map(([key, value]) => [key, JSON.stringify(value)]),
    ).toString()
    return (
      <a href={query ? `${path}?${query}` : path} {...rest}>
        {children}
      </a>
    )
  },
}))

const NOTEBOOK = '11111111-1111-4111-8111-111111111111'
const TOPIC = '55555555-5555-4555-8555-555555555555'
const SUMMARY = '99999999-9999-4999-8999-999999999992'

const ITEM: Item = {
  questionId: '22222222-2222-4222-8222-222222222222',
  code: 100013,
  position: 2,
  errorCount: 3,
  lastErrorAt: '2026-12-08T12:00:00.000Z',
  recovered: false,
  topic: {
    id: TOPIC,
    name: 'Crase',
    disciplineName: 'Português',
    questionsScope: 'course',
    questionCount: 12,
    learn: { summaryId: SUMMARY },
  },
}

beforeAll(async () => {
  await i18n.changeLanguage('pt')
})

describe('NotebookErrorItem (regras de Cadernos, §5.7 a §5.10)', () => {
  it('"Estudar assunto" abre o assunto no Aprendizado, no resumo do subassunto', () => {
    render(<NotebookErrorItem notebookId={NOTEBOOK} item={ITEM} rank={1} />)
    const link = screen.getByRole('link', { name: 'Estudar o assunto Crase no Aprendizado' })
    const url = new URL(link.getAttribute('href') ?? '', 'http://x')
    expect(url.pathname).toBe('/learn')
    expect(JSON.parse(url.searchParams.get('topicId') ?? '')).toBe(TOPIC)
    expect(JSON.parse(url.searchParams.get('summaryId') ?? '')).toBe(SUMMARY)
    expect(link.textContent).toBe('Estudar assunto')
  })

  it('sem resumo do subassunto, abre só o assunto', () => {
    render(
      <NotebookErrorItem
        notebookId={NOTEBOOK}
        item={{ ...ITEM, topic: { ...ITEM.topic, learn: { summaryId: null } } }}
        rank={1}
      />,
    )
    const link = screen.getByRole('link', { name: /Estudar o assunto Crase/ })
    const url = new URL(link.getAttribute('href') ?? '', 'http://x')
    expect(url.searchParams.has('summaryId')).toBe(false)
    expect(JSON.parse(url.searchParams.get('topicId') ?? '')).toBe(TOPIC)
  })

  it('sem conteúdo no Aprendizado, "Estudar assunto" não aparece; as outras ações ficam', () => {
    render(
      <NotebookErrorItem
        notebookId={NOTEBOOK}
        item={{ ...ITEM, topic: { ...ITEM.topic, learn: null } }}
        rank={1}
      />,
    )
    expect(screen.queryByRole('link', { name: /Estudar o assunto/ })).toBeNull()
    expect(screen.getByRole('link', { name: 'Resolver só a questão #100013' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /Resolver o assunto Crase/ })).toBeTruthy()
  })

  it('"Resolver o assunto" no curso abre "Meu curso", sem escopo (§5.9)', () => {
    render(<NotebookErrorItem notebookId={NOTEBOOK} item={ITEM} rank={1} />)
    const link = screen.getByRole('link', { name: 'Resolver o assunto Crase, 12 questões' })
    const url = new URL(link.getAttribute('href') ?? '', 'http://x')
    expect(url.pathname).toBe('/questions')
    expect(url.searchParams.has('scope')).toBe(false)
    expect(JSON.parse(url.searchParams.get('topicIds') ?? '')).toEqual([TOPIC])
  })

  it('fora do curso, "Resolver o assunto" abre "Todas as questões" no assunto (§5.14)', () => {
    render(
      <NotebookErrorItem
        notebookId={NOTEBOOK}
        item={{ ...ITEM, topic: { ...ITEM.topic, questionsScope: 'all', questionCount: 3 } }}
        rank={1}
      />,
    )
    const link = screen.getByRole('link', {
      name: 'Resolver o assunto Crase em Todas as questões, 3 questões',
    })
    const url = new URL(link.getAttribute('href') ?? '', 'http://x')
    expect(url.pathname).toBe('/questions')
    expect(JSON.parse(url.searchParams.get('scope') ?? '')).toBe('all')
    expect(JSON.parse(url.searchParams.get('topicIds') ?? '')).toEqual([TOPIC])
    expect(link.textContent).toBe('Resolver o assunto (3)')
  })

  it('sem questão do assunto para resolver, o botão fica desabilitado', () => {
    render(
      <NotebookErrorItem
        notebookId={NOTEBOOK}
        item={{ ...ITEM, topic: { ...ITEM.topic, questionsScope: 'all', questionCount: 0 } }}
        rank={1}
      />,
    )
    expect(screen.queryByRole('link', { name: /Resolver o assunto/ })).toBeNull()
    const button = screen.getByRole('button', { name: 'Sem questões do assunto para resolver' })
    expect((button as HTMLButtonElement).disabled).toBe(true)
  })
})
