# ToggleSwitch

## Objetivo

Componente genérico de toggle liga/desliga (switch) para alternar entre dois estados. Reutilizável entre diferentes features do sistema.

A **única responsabilidade** do componente é renderizar um botão com aparência de switch — ele **não conhece** APIs, entidades, rotas ou regras de negócio.

---

## Responsabilidades

### O componente **faz**:

- Renderizar um botão com `role="switch"`
- Destacar visualmente o estado checked/unchecked
- Disparar callback `onCheckedChange` ao clicar
- Suportar estado desabilitado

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
    └── toggle-switch/
        ├── components/
        │   └── toggle-switch.tsx       # Componente principal
        ├── types/
        │   └── toggle-switch.types.ts  # Tipos e interfaces
        ├── docs/
        │   └── toggle-switch.md        # Documentação
        └── index.ts                    # Barrel export
```

---

## Propriedades

| Prop               | Tipo                 | Descrição                              |
| ------------------ | -------------------- | -------------------------------------- |
| `checked`          | `boolean`            | Estado atual (true = ligado)           |
| `onCheckedChange`  | `() => void`         | Callback disparado ao clicar no toggle |
| `disabled`         | `boolean` (opcional) | Desabilita a interação                 |
| `aria-label`       | `string` (opcional)  | Label acessível para o toggle          |
| `id`               | `string` (opcional)  | Liga o toggle a um `<Label htmlFor>`   |
| `aria-describedby` | `string` (opcional)  | `id` do texto que explica o toggle     |

Com um rótulo visível, prefira `id` + `<Label htmlFor>` a `aria-label`:

```tsx
<Label htmlFor="notify-toggle">Avisar por e-mail</Label>
<p id="notify-toggle-hint">Quem atende recebe um e-mail a cada lead novo.</p>
<ToggleSwitch
  id="notify-toggle"
  aria-describedby="notify-toggle-hint"
  checked={enabled}
  onCheckedChange={() => setEnabled((value) => !value)}
/>
```

---

## Fluxo de Dados

```mermaid
flowchart LR
    Feature[Feature] -->|checked, onCheckedChange| ToggleSwitch
    ToggleSwitch -->|onCheckedChange| Feature

    subgraph ToggleSwitch [ToggleSwitch]
        direction TB
        Track[Faixa clicável]
        Thumb[Indicador checked/unchecked]
    end
```

### Fluxo detalhado

1. A **feature** define o estado atual (`checked`) e o callback (`onCheckedChange`)
2. A feature passa as props para o `ToggleSwitch`
3. O componente renderiza o switch com o estado visual correto
4. Ao clicar, o componente chama `onCheckedChange`
5. A feature atualiza o estado e repassa o novo `checked`
