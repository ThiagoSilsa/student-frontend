# Toggle

## Objetivo

Componente genérico de toggle (seleção única) para alternar entre opções visualmente, similar a um grupo de botões ou tabs. Reutilizável entre diferentes features do sistema.

A **única responsabilidade** do componente é renderizar um conjunto de opções selecionáveis onde apenas uma pode estar ativa por vez — ele **não conhece** APIs, entidades, rotas ou regras de negócio.

---

## Responsabilidades

### O componente **faz**:

- Renderizar uma lista de itens clicáveis
- Destacar visualmente o item atualmente selecionado
- Disparar callback `onChange` ao clicar em um item
- Suportar itens desabilitados via `disabled`

### O componente **não faz**:

- ❌ Fazer requisições HTTP
- ❌ Conhecer APIs ou endpoints
- ❌ Conter regras de negócio
- ❌ Gerenciar estado interno (é controlado via props)

---

## Estrutura

```text
shared/
└── components/
    └── toggle/
        ├── components/
        │   ├── toggle.tsx            # Componente principal
        │   └── toggle.test.tsx       # Testes
        ├── types/
        │   └── toggle.types.ts       # Tipos e interfaces
        ├── docs/
        │   └── toggle.md             # Documentação
        └── index.ts                  # Barrel export
```

---

## Propriedades

| Prop        | Tipo                 | Descrição                                                                                                                   |
| ----------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `items`     | `ToggleItem<T>[]`    | Lista de itens para renderizar                                                                                              |
| `value`     | `T`                  | Valor do item atualmente selecionado                                                                                        |
| `onChange`  | `(value: T) => void` | Callback disparado ao selecionar um item                                                                                    |
| `className` | `string` (opcional)  | Classes extras do grupo                                                                                                     |
| `ariaLabel` | `string` (opcional)  | Nome do grupo para o leitor de tela, quando nenhum texto à vista o nomeia (ex.: o seletor de período da Home do backoffice) |

### ToggleItem\<T\>

| Prop       | Tipo                   | Descrição                    |
| ---------- | ---------------------- | ---------------------------- |
| `id`       | `T`                    | Identificador único do item  |
| `label`    | `string`               | Texto exibido para o item    |
| `icon`     | `ReactNode` (opcional) | Ícone exibido junto ao label |
| `disabled` | `boolean` (opcional)   | Desabilita o item            |

---

## Fluxo de Dados

```mermaid
flowchart LR
    Feature[Feature] -->|items, value, onChange| Toggle
    Toggle -->|onChange| Feature

    subgraph Toggle [Toggle]
        direction TB
        Items[Itens clicáveis]
        Active[Item ativo destacado]
    end
```

### Fluxo detalhado

1. A **feature** define a lista de opções (`items`) e o valor atual (`value`)
2. A feature passa os itens e callbacks para o `Toggle`
3. O componente renderiza as opções e destaca a ativa
4. Ao clicar em um item, o componente chama `onChange` com o novo valor
5. A feature atualiza o estado e repassa o novo `value`
