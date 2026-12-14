// Testing Library
import { render } from '@testing-library/react'

// Testing
import { describe, expect, it } from 'vitest'

// Component
import { Skeleton } from './skeleton'

describe('Skeleton', () => {
  it('por padrão é um div com o pulso e as classes de quem usa', () => {
    const { container } = render(<Skeleton className="h-4 w-48" />)

    const skeleton = container.firstElementChild as HTMLElement
    expect(skeleton.tagName).toBe('DIV')
    expect(skeleton.getAttribute('data-slot')).toBe('skeleton')
    expect(skeleton.className).toContain('animate-pulse')
    expect(skeleton.className).toContain('h-4 w-48')
  })

  it('com asChild, o filho recebe as classes e os atributos, sem um div em volta', () => {
    const { container } = render(
      <h3>
        <Skeleton asChild aria-hidden="true" className="inline-block h-4 w-48">
          <span />
        </Skeleton>
      </h3>,
    )

    const heading = container.querySelector('h3') as HTMLElement
    const skeleton = heading.firstElementChild as HTMLElement
    expect(skeleton.tagName).toBe('SPAN')
    expect(skeleton.getAttribute('data-slot')).toBe('skeleton')
    expect(skeleton.getAttribute('aria-hidden')).toBe('true')
    expect(skeleton.className).toContain('animate-pulse')
    expect(skeleton.className).toContain('inline-block h-4 w-48')
    expect(heading.querySelector('div')).toBeNull()
  })
})
