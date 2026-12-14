import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'

// Components
import { JsonBlock } from './json-block'

describe('JsonBlock', () => {
  it('mostra o JSON indentado, com a chave e o número coloridos', () => {
    const { container } = render(<JsonBlock value={{ ad_id: '120', count: 2 }} />)

    const block = container.querySelector('pre')
    expect(block?.textContent).toBe(JSON.stringify({ ad_id: '120', count: 2 }, null, 2))
    expect(container.querySelector('.text-primary')?.textContent).toBe('"ad_id"')
    expect(container.querySelector('.text-sky-700')?.textContent).toBe('2')
  })
})
