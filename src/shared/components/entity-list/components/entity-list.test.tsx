import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'

import { EntityList } from './entity-list'

type Person = { id: string; name: string }

/** Um card com estado próprio, como o menu "⋯" aberto. */
function PersonCard({ person }: { person: Person }) {
  const [open, setOpen] = useState(false)
  return (
    <button type="button" onClick={() => setOpen(true)}>
      {open ? `${person.name} aberto` : person.name}
    </button>
  )
}

const people: Person[] = ['Ana', 'João', 'Maria'].map((name) => ({ id: name, name }))

function listOf(items: Person[], getItemKey?: (person: Person) => string) {
  return (
    <EntityList
      items={items}
      total={items.length}
      getItemKey={getItemKey}
      renderItem={(person) => <PersonCard person={person} />}
    />
  )
}

describe('EntityList', () => {
  it('com getItemKey, o estado do card fica com o item quando alguém acima sai', () => {
    const { rerender } = render(listOf(people, (person) => person.id))

    fireEvent.click(screen.getByRole('button', { name: 'Maria' }))
    rerender(listOf([people[0], people[2]], (person) => person.id))

    expect(screen.getByRole('button', { name: 'Maria aberto' })).toBeTruthy()
  })

  it('sem getItemKey, a chave continua sendo a posição', () => {
    const { rerender } = render(listOf(people))

    fireEvent.click(screen.getByRole('button', { name: 'João' }))
    rerender(listOf([people[0], people[2]]))

    // A Maria ocupou a posição do João e herdou o estado dele.
    expect(screen.getByRole('button', { name: 'Maria aberto' })).toBeTruthy()
  })
})
