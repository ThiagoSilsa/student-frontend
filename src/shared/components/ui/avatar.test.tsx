// Testing Library
import { render } from '@testing-library/react'

// Testing
import { describe, expect, it } from 'vitest'

// Types
import type { ComponentProps } from 'react'

// Component
import { Avatar, AvatarFallback } from './avatar'

type AvatarSize = NonNullable<ComponentProps<typeof Avatar>['size']>

/**
 * Um token da escala: o lado que ele rende e o override de texto do fallback,
 * quando existe.
 *
 * `default`, `md` e `lg` **não** definem override: o texto deles é o base do
 * componente (`text-sm`). Por isso a prova da tipografia é a presença dos
 * overrides de `sm`/`xl`/`2xl` e a ausência de override para os outros três —
 * e não um `toContain('text-sm')`, que a classe base satisfaria sozinha.
 */
type Token = {
  size: AvatarSize
  lado: string
  variante?: string
}

const TAMANHOS: ReadonlyArray<Token> = [
  { size: 'sm', lado: 'size-6', variante: 'group-data-[size=sm]/avatar:text-xs' },
  { size: 'default', lado: 'size-8' },
  { size: 'md', lado: 'size-9' },
  { size: 'lg', lado: 'size-10' },
  { size: 'xl', lado: 'size-12', variante: 'group-data-[size=xl]/avatar:text-lg' },
  { size: '2xl', lado: 'size-16', variante: 'group-data-[size=2xl]/avatar:text-xl' },
]

/** Avatar com fallback e iniciais, como as telas montam. */
function renderAvatar(size: AvatarSize, className?: string) {
  return render(
    <Avatar size={size} className={className} data-testid="avatar">
      <AvatarFallback data-testid="fallback">NF</AvatarFallback>
    </Avatar>,
  )
}

describe('Avatar', () => {
  for (const { size, lado } of TAMANHOS) {
    it(`o token ${size} rende o lado ${lado}`, () => {
      const { getByTestId } = renderAvatar(size)

      expect(getByTestId('avatar').getAttribute('data-size')).toBe(size)
      expect(getByTestId('avatar').className).toContain(lado)
    })
  }

  it('preserva a classe extra de quem usa o avatar', () => {
    const { getByTestId } = renderAvatar('default', 'ring-primary')

    expect(getByTestId('avatar').className).toContain('ring-primary')
  })
})

describe('AvatarFallback — tipografia derivada do size', () => {
  it('define o override de texto dos tokens que fogem do base', () => {
    const fallback = renderAvatar('default').getByTestId('fallback').className

    for (const { size, variante } of TAMANHOS) {
      if (!variante) continue

      expect(fallback, `o token ${size} perdeu o override de texto`).toContain(variante)
    }
  })

  it('não define override para default, md nem lg — eles usam o texto base', () => {
    const fallback = renderAvatar('default').getByTestId('fallback').className

    expect(fallback).not.toContain('group-data-[size=default]/avatar:text-')
    expect(fallback).not.toContain('group-data-[size=md]/avatar:text-')
    expect(fallback).not.toContain('group-data-[size=lg]/avatar:text-')
  })
})

describe('AvatarFallback', () => {
  it('usa o contraste de marca, o mesmo em qualquer tamanho', () => {
    for (const { size } of TAMANHOS) {
      const { getByTestId, unmount } = renderAvatar(size)
      const fallback = getByTestId('fallback')

      expect(fallback.className).toContain('bg-primary/10')
      expect(fallback.className).toContain('text-primary')
      expect(fallback.textContent).toBe('NF')

      unmount()
    }
  })
})
