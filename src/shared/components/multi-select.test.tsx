import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'

import { MultiSelect } from './multi-select'

import type { MultiSelectOption } from './multi-select'

const SINGLE: MultiSelectOption[] = [{ id: 'disciplina-1', label: 'Matriz' }]
const SEVERAL: MultiSelectOption[] = [
  { id: 'disciplina-1', label: 'Matriz' },
  { id: 'disciplina-2', label: 'Filial' },
]

/**
 * Envoltório controlado, como os construtores de recorte usam.
 *
 * O componente é controlado: sem alguém guardando o que ele emite, a adoção do
 * valor único não teria como ser observada — e é justamente ela que está sob
 * teste.
 */
function Controlled({
  options,
  disabled,
  onChangeSpy,
}: {
  options: MultiSelectOption[]
  disabled?: boolean
  onChangeSpy?: (value: string[]) => void
}) {
  const [value, setValue] = useState<string[]>([])

  return (
    <MultiSelect
      options={options}
      value={value}
      disabled={disabled}
      onChange={(next) => {
        onChangeSpy?.(next)
        setValue(next)
      }}
      placeholder="Selecione"
      emptyLabel="Nada a escolher"
    />
  )
}

describe('MultiSelect', () => {
  describe('com uma opção só', () => {
    it('adota o valor único sem o operador tocar no campo', () => {
      // Travar sem adotar é o que produzia um campo que nunca ficava válido:
      // o formulário recusava e a tela não dizia por quê.
      const onChange = vi.fn()

      render(<Controlled options={SINGLE} onChangeSpy={onChange} />)

      expect(onChange).toHaveBeenCalledWith(['disciplina-1'])
      expect(screen.getByText('Matriz')).toBeTruthy()
    })

    it('trava o controle depois de adotar', () => {
      // Pelo container, e não por papel: a etiqueta do valor escolhido traz o
      // seu próprio `role="button"` para removê-la, e os dois casariam.
      const { container } = render(<Controlled options={SINGLE} />)

      expect(container.querySelector('button')?.disabled).toBe(true)
    })

    it('adota uma vez só, mesmo se quem chama descartar a mudança', () => {
      // Sem a marca de adoção, um formulário que ignorasse o `onChange`
      // deixaria `value` vazio e o efeito rodaria a cada render — laço.
      const onChange = vi.fn()

      render(
        <MultiSelect
          options={SINGLE}
          value={[]}
          onChange={onChange}
          emptyLabel="Nada a escolher"
        />,
      )

      expect(onChange).toHaveBeenCalledTimes(1)
    })

    it('não sobrescreve escolha já feita', () => {
      const onChange = vi.fn()

      render(
        <MultiSelect
          options={SEVERAL}
          value={['disciplina-2']}
          onChange={onChange}
          emptyLabel="Nada a escolher"
        />,
      )

      expect(onChange).not.toHaveBeenCalled()
    })

    it('campo desabilitado é leitura, e leitura não escreve', () => {
      const onChange = vi.fn()

      render(<Controlled options={SINGLE} disabled onChangeSpy={onChange} />)

      expect(onChange).not.toHaveBeenCalled()
    })
  })

  describe('sem opção nenhuma', () => {
    it('não trava — não há valor a adotar', () => {
      // Travar aqui é indistinguível de "as opções não chegaram", e foi o que
      // fez o construtor de público parecer quebrado.
      render(<Controlled options={[]} />)

      expect(screen.getByRole<HTMLButtonElement>('button', { name: /Selecione/ }).disabled).toBe(
        false,
      )
    })

    it('diz que não há o que escolher, em vez de ficar mudo', () => {
      render(<Controlled options={[]} />)

      fireEvent.click(screen.getByRole('button', { name: /Selecione/ }))

      expect(screen.getByText('Nada a escolher')).toBeTruthy()
    })

    it('não escreve valor nenhum', () => {
      const onChange = vi.fn()

      render(<Controlled options={[]} onChangeSpy={onChange} />)

      expect(onChange).not.toHaveBeenCalled()
    })
  })

  describe('com várias opções', () => {
    it('fica ativo e não escolhe por conta própria', () => {
      const onChange = vi.fn()

      render(<Controlled options={SEVERAL} onChangeSpy={onChange} />)

      expect(onChange).not.toHaveBeenCalled()
      expect(screen.getByRole<HTMLButtonElement>('button', { name: /Selecione/ }).disabled).toBe(
        false,
      )
    })

    it('o operador escolhe e o valor sobe', () => {
      const onChange = vi.fn()

      render(<Controlled options={SEVERAL} onChangeSpy={onChange} />)

      fireEvent.click(screen.getByRole('button', { name: /Selecione/ }))
      fireEvent.click(screen.getByText('Filial'))

      expect(onChange).toHaveBeenCalledWith(['disciplina-2'])
    })
  })

  describe('quando a lista muda depois de montada', () => {
    it('adota ao passar de vazia para uma opção só', () => {
      // É o caso real: a lista chega da API depois da primeira renderização.
      const onChange = vi.fn()

      const { rerender } = render(
        <MultiSelect options={[]} value={[]} onChange={onChange} emptyLabel="Nada a escolher" />,
      )

      expect(onChange).not.toHaveBeenCalled()

      rerender(
        <MultiSelect
          options={SINGLE}
          value={[]}
          onChange={onChange}
          emptyLabel="Nada a escolher"
        />,
      )

      expect(onChange).toHaveBeenCalledWith(['disciplina-1'])
    })
  })
})

describe('MultiSelect — condição opcional', () => {
  it('não trava nem adota a opção única quando é opcional', () => {
    // Vazio ali quer dizer "qualquer um", e adotar sozinho estreitaria o filtro
    // sem ninguém pedir. No recorte de público isso passaria a excluir quem
    // está na pipeline sem etapa nenhuma.
    const onChange = vi.fn()
    const { container } = render(
      <MultiSelect options={SINGLE} value={[]} onChange={onChange} optional />,
    )

    expect(onChange).not.toHaveBeenCalled()
    expect(container.querySelector('button')?.disabled).toBe(false)
  })

  it('sem `optional`, a opção única continua sendo adotada', () => {
    const onChange = vi.fn()
    render(<MultiSelect options={SINGLE} value={[]} onChange={onChange} />)

    expect(onChange).toHaveBeenCalledWith(['disciplina-1'])
  })
})

describe('MultiSelect — nome acessível', () => {
  it('usa o `aria-label` no gatilho, quando vem', () => {
    render(
      <MultiSelect
        options={SINGLE}
        value={[]}
        onChange={vi.fn()}
        optional
        aria-label="Disciplina: Todas"
      />,
    )

    expect(screen.getByRole('button', { name: 'Disciplina: Todas' })).toBeDefined()
  })
})

describe('MultiSelect — valor que saiu das opções', () => {
  /*
    O caso real: uma regra salva sobre pipeline que depois foi desativada. O
    backend passou a oferecer só pipeline ativa, e a interseção antiga fazia a
    tela mostrar menos filtro do que o gravado — numa tela que decide quem
    recebe mensagem cobrada.
  */
  it('desenha o escolhido que a lista não oferece mais', () => {
    render(
      <MultiSelect
        options={SEVERAL}
        value={['disciplina-2', 'curso-desativada']}
        onChange={vi.fn()}
        unavailableLabel="Indisponível"
      />,
    )

    expect(screen.getByText('Filial')).toBeTruthy()
    expect(screen.getByText('Indisponível')).toBeTruthy()
  })

  it('sem rótulo, mostra o próprio id em vez de sumir com ele', () => {
    // Ilegível, mas honesto — é o que `ruleValueLabels` já faz no resumo do
    // recorte. Esconder faria o filtro parecer menor do que é.
    render(<MultiSelect options={SEVERAL} value={['curso-desativada']} onChange={vi.fn()} />)

    expect(screen.getByText('curso-desativada')).toBeTruthy()
  })

  it('leva o id ao nome acessível quando o rótulo é genérico', () => {
    // Duas etiquetas indisponíveis anunciariam o mesmo texto, e não haveria
    // como dizer qual está sendo removida.
    render(
      <MultiSelect
        options={SEVERAL}
        value={['curso-a', 'curso-b']}
        onChange={vi.fn()}
        unavailableLabel="Indisponível"
      />,
    )

    expect(screen.getByRole('button', { name: 'Indisponível (curso-a) ✕' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Indisponível (curso-b) ✕' })).toBeTruthy()
  })

  it('o operador remove o valor indisponível', () => {
    const onChange = vi.fn()

    render(
      <MultiSelect
        options={SEVERAL}
        value={['disciplina-2', 'curso-desativada']}
        onChange={onChange}
        unavailableLabel="Indisponível"
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Indisponível (curso-desativada) ✕' }))

    expect(onChange).toHaveBeenCalledWith(['disciplina-2'])
  })

  it('não some sozinho: abrir a tela não escreve nada', () => {
    // Remover automaticamente mudaria o público de uma campanha sem ninguém
    // pedir — é o que esta correção existe para evitar.
    const onChange = vi.fn()

    render(
      <MultiSelect
        options={SEVERAL}
        value={['curso-desativada']}
        onChange={onChange}
        unavailableLabel="Indisponível"
      />,
    )

    expect(onChange).not.toHaveBeenCalled()
  })

  it('mantém a ordem em que o formulário guarda os ids', () => {
    const { container } = render(
      <MultiSelect
        options={SEVERAL}
        value={['disciplina-2', 'curso-desativada', 'disciplina-1']}
        onChange={vi.fn()}
        unavailableLabel="Indisponível"
      />,
    )

    const badges = Array.from(container.querySelectorAll('[data-slot="badge"]'))

    expect(badges.map((badge) => badge.textContent)).toEqual(['Filial', 'Indisponível', 'Matriz'])
  })

  it('não trava com uma opção só quando há valor indisponível', () => {
    // A trava de opção única supõe que não sobrou escolha. Sobrou: tirar o que
    // não é mais oferecido. Travar deixaria a etiqueta visível e irremovível.
    const { container } = render(
      <MultiSelect
        options={SINGLE}
        value={['curso-desativada']}
        onChange={vi.fn()}
        unavailableLabel="Indisponível"
      />,
    )

    expect(container.querySelector('button')?.disabled).toBe(false)
  })
})

describe('MultiSelect — id repetido em `value`', () => {
  it('desenha uma etiqueta só', () => {
    // `value` é um conjunto. Duas etiquetas iguais teriam a mesma chave de
    // React, e remover uma tiraria as duas.
    const { container } = render(
      <MultiSelect options={SEVERAL} value={['disciplina-1', 'disciplina-1']} onChange={vi.fn()} />,
    )

    expect(container.querySelectorAll('[data-slot="badge"]')).toHaveLength(1)
  })
})

describe('MultiSelect — enquanto as opções não chegam', () => {
  it('não chama de indisponível o que ainda não teve como ser oferecido', () => {
    // A lista chega da API depois da primeira renderização, e o consumidor
    // marca essa espera com `disabled`. Sem isto, todo recorte salvo piscaria
    // "Indisponível" ao abrir a tela.
    render(
      <MultiSelect
        options={[]}
        value={['curso-a']}
        onChange={vi.fn()}
        disabled
        unavailableLabel="Indisponível"
      />,
    )

    expect(screen.queryByText('Indisponível')).toBeNull()
  })

  it('lista vazia com o controle ativo é ausência de verdade, e aí julga', () => {
    // Todas as pipelines desativadas, por exemplo: não há mesmo o que oferecer,
    // e o que está gravado continua recortando.
    render(
      <MultiSelect
        options={[]}
        value={['curso-a']}
        onChange={vi.fn()}
        unavailableLabel="Indisponível"
      />,
    )

    expect(screen.getByText('Indisponível')).toBeTruthy()
  })

  it('com a lista já carregada, o controle desabilitado ainda julga', () => {
    // Formulário em leitura é onde mais importa ler a regra inteira.
    render(
      <MultiSelect
        options={SEVERAL}
        value={['curso-a']}
        onChange={vi.fn()}
        disabled
        unavailableLabel="Indisponível"
      />,
    )

    expect(screen.getByText('Indisponível')).toBeTruthy()
  })
})

describe('MultiSelect — a escolha "todas"', () => {
  /**
   * Envoltório controlado com "todas", como o formulário da rota guarda: a
   * lista e "todas" em dois campos.
   */
  function ControlledWithAll({
    options,
    initialAll = false,
    initialValue = [],
    onAllSpy,
  }: {
    options: MultiSelectOption[]
    initialAll?: boolean
    initialValue?: string[]
    onAllSpy?: (selected: boolean) => void
  }) {
    const [value, setValue] = useState<string[]>(initialValue)
    const [all, setAll] = useState(initialAll)

    return (
      <MultiSelect
        options={options}
        value={value}
        onChange={setValue}
        placeholder="Selecione"
        allOption={{
          label: 'Todas',
          description: 'Também as que vierem depois',
          selected: all,
          onChange: (next) => {
            onAllSpy?.(next)
            setAll(next)
          },
        }}
      />
    )
  }

  it('fica no alto da lista, com a descrição, e ligar esvazia as escolhidas', () => {
    const onAll = vi.fn()
    render(<ControlledWithAll options={SEVERAL} initialValue={['disciplina-1']} onAllSpy={onAll} />)

    // O gatilho é o primeiro botão: as etiquetas dentro dele têm o próprio `role="button"`.
    fireEvent.click(document.querySelector('button')!)
    const rows = screen
      .getAllByRole('button')
      .filter((button) => button.closest('[data-slot="popover-content"]'))
    expect(rows[0].textContent).toBe('TodasTambém as que vierem depois')

    fireEvent.click(screen.getByText('Também as que vierem depois'))

    expect(onAll).toHaveBeenCalledWith(true)
    expect(screen.getByRole('button', { name: 'Todas ✕' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Matriz ✕' })).toBeNull()
    // Desligar "todas" mostra que a lista ficou vazia, e não a escolha de antes.
    fireEvent.click(screen.getByRole('button', { name: 'Todas ✕' }))
    expect(screen.queryByRole('button', { name: 'Matriz ✕' })).toBeNull()
  })

  it('o X da etiqueta desliga "todas" e volta ao campo vazio', () => {
    render(<ControlledWithAll options={SEVERAL} initialAll />)

    fireEvent.click(screen.getByRole('button', { name: 'Todas ✕' }))

    expect(screen.queryByRole('button', { name: 'Todas ✕' })).toBeNull()
    expect(screen.getByText('Selecione')).toBeTruthy()
  })

  it('escolher uma opção com "todas" ligada troca "todas" por ela', () => {
    const onAll = vi.fn()
    render(<ControlledWithAll options={SEVERAL} initialAll onAllSpy={onAll} />)

    fireEvent.click(document.querySelector('button')!)
    fireEvent.click(screen.getByText('Filial'))

    expect(onAll).toHaveBeenCalledWith(false)
    expect(screen.getByRole('button', { name: 'Filial ✕' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Todas ✕' })).toBeNull()
  })

  it('nessa troca, manda a lista nova antes de desligar "todas"', () => {
    const calls: string[] = []
    render(
      <MultiSelect
        options={SEVERAL}
        value={[]}
        onChange={(ids) => calls.push(`value:${ids.join(',')}`)}
        allOption={{
          label: 'Todas',
          selected: true,
          onChange: (next) => calls.push(`all:${next}`),
        }}
      />,
    )

    fireEvent.click(document.querySelector('button')!)
    fireEvent.click(screen.getByText('Filial'))

    expect(calls).toEqual(['value:disciplina-2', 'all:false'])
  })

  it('com uma opção só, não adota nem trava: "todas" e a única são escolhas diferentes', () => {
    const onChange = vi.fn()
    const { container } = render(
      <MultiSelect
        options={SINGLE}
        value={[]}
        onChange={onChange}
        allOption={{ label: 'Todas', selected: false, onChange: vi.fn() }}
      />,
    )

    expect(onChange).not.toHaveBeenCalled()
    expect(container.querySelector('button')?.disabled).toBe(false)
  })

  it('a busca esconde "todas"', () => {
    const many = Array.from({ length: 9 }, (_, index) => ({
      id: `unit-${index}`,
      label: `Unidade ${index}`,
    }))
    render(
      <MultiSelect
        options={many}
        value={[]}
        onChange={vi.fn()}
        placeholder="Selecione"
        searchPlaceholder="Buscar"
        allOption={{ label: 'Todas', selected: false, onChange: vi.fn() }}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /Selecione/ }))
    expect(screen.getByText('Todas')).toBeTruthy()
    fireEvent.change(screen.getByPlaceholderText('Buscar'), { target: { value: 'Unidade 3' } })

    expect(screen.queryByText('Todas')).toBeNull()
    expect(screen.getByText('Unidade 3')).toBeTruthy()
  })
})

describe('MultiSelect — rótulo do indisponível por id', () => {
  it('dá a cada valor que saiu da lista o rótulo que a função devolve', () => {
    const names: Record<string, string> = { 'unit-x': 'Resende', 'unit-y': 'Barra Mansa' }
    render(
      <MultiSelect
        options={SEVERAL}
        value={['unit-x', 'unit-y']}
        onChange={vi.fn()}
        unavailableLabel={(id) => `${names[id]} (indisponível)`}
      />,
    )

    expect(screen.getByText('Resende (indisponível)')).toBeTruthy()
    expect(screen.getByText('Barra Mansa (indisponível)')).toBeTruthy()
  })

  it('com o nome dado pela função, deixa o id fora do nome acessível e do title', () => {
    render(
      <MultiSelect
        options={SEVERAL}
        value={['unit-x', 'unit-z']}
        onChange={vi.fn()}
        unavailableLabel={(id) => (id === 'unit-x' ? 'Resende (indisponível)' : id)}
      />,
    )

    const named = screen.getByRole('button', { name: 'Resende (indisponível) ✕' })
    expect(named.closest('[data-slot="badge"]')?.getAttribute('title')).toBeNull()
    // A função que devolve o próprio id vale como sem rótulo: o id fica no title.
    const unnamed = screen.getByRole('button', { name: 'unit-z ✕' })
    expect(unnamed.closest('[data-slot="badge"]')?.getAttribute('title')).toBe('unit-z')
  })

  it('com o mesmo nome em duas etiquetas, mantém o id no nome acessível e no title', () => {
    render(
      <MultiSelect
        options={SEVERAL}
        value={['unit-x', 'unit-y']}
        onChange={vi.fn()}
        unavailableLabel={() => 'Centro (indisponível)'}
      />,
    )

    for (const id of ['unit-x', 'unit-y']) {
      const remove = screen.getByRole('button', { name: `Centro (indisponível) (${id}) ✕` })
      expect(remove.closest('[data-slot="badge"]')?.getAttribute('title')).toBe(id)
    }
  })
})

describe('MultiSelect — opção esmaecida', () => {
  it('esmaece a linha sem desabilitá-la: a opção continua escolhível', () => {
    const onChange = vi.fn()
    render(
      <MultiSelect
        options={[
          { id: 'a', label: 'Com questões (3)' },
          { id: 'b', label: 'Sem questões (0)', muted: true },
        ]}
        value={[]}
        onChange={onChange}
        placeholder="Escolha"
        optional
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: /Escolha/ }))

    const muted = screen.getByText('Sem questões (0)').closest('button')
    expect(muted?.className).toContain('text-muted-foreground')
    expect(muted?.disabled).toBe(false)
    expect(screen.getByText('Com questões (3)').closest('button')?.className).not.toContain(
      'text-muted-foreground',
    )

    fireEvent.click(screen.getByText('Sem questões (0)'))
    expect(onChange).toHaveBeenCalledWith(['b'])
  })
})
