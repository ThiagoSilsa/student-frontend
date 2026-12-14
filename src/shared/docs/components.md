# Componentes

Preferir:

```txt
components/
```

para componentes específicos da feature.

Componentes genéricos devem ficar em:

```txt
shared/components
```

Caso componente seja maior e mais complexo, crie uma pasta só para ele;
Deverá ter .md em docs explicando seu uso

```txt
shared/components/componente-generico
```

Ele também seguirá a mesma configuração de pastas das features :

```txt
📦nome-do-componente
 ┣ 📂components
 ┣ 📂hooks
 ┣ 📂docs
 ┣ 📂lib
 ┣ 📂schemas
 ┗ 📂types
```

## Avatar

O `Avatar` decide **tamanho**, **contraste** e **tipografia**; a tela só escolhe o tamanho.

```tsx
<Avatar size="md">
  <AvatarFallback>{getInitials(nome)}</AvatarFallback>
</Avatar>
```

Escala fechada da prop `size`:

| `size`    | lado | texto do fallback |
| --------- | ---- | ----------------- |
| `sm`      | 24px | `text-xs`         |
| `default` | 32px | `text-sm`         |
| `md`      | 36px | `text-sm`         |
| `lg`      | 40px | `text-sm`         |
| `xl`      | 48px | `text-lg`         |
| `2xl`     | 64px | `text-xl`         |

- Nunca passe `size-*`/`h-*`/`w-*` para o `Avatar` — use o token da escala.
- Nunca sobrescreva cor nem tamanho de texto no `AvatarFallback`: o padrão é um só (`bg-primary/10 text-primary`, peso `font-semibold`).
- Estado (offline/inativo) se diz por anel, opacidade ou `grayscale` no `Avatar`, nunca trocando a cor do fallback.
- As iniciais vêm de `getInitials` (`#/shared/utils/get-initials`), nunca de um `slice` local.

## IconLabel

Um ícone num círculo, com o título e uma linha de baixo ao lado. É o desenho das
escolhas de um menu, como o seletor de número do Inbox e o "Abrir conversa" da
ficha do lead.

```tsx
<IconLabel
  icon={<Pencil />}
  title={t('actions.edit')}
  description={t('moreActions.editDescription')}
  wrap
/>
```

- Por padrão as duas linhas cortam com reticências, porque o número ou o @ cabe numa linha só.
- Com `wrap`, elas quebram linha. Use quando a descrição é uma frase, como a de uma ação no menu "Mais ações" da ficha: cortada, ela perderia o sentido.
- Os testes travam os dois jeitos. Quem usa o padrão não pode passar a quebrar, e quem usa `wrap` não pode voltar a cortar.

Teste: `src/shared/components/icon-label/icon-label.test.tsx`.

## MultiSelect

Escolha de **vários** itens de uma lista. O gatilho mostra os escolhidos como
etiquetas removíveis, e o formulário guarda os ids.

```tsx
<MultiSelect
  options={units.map((unit) => ({ id: unit.id, label: unit.name }))}
  value={unitIds}
  onChange={setUnitIds}
  placeholder={t('units-placeholder')}
  unavailableLabel={(id) => t('unit-unavailable', { name: savedNames[id] ?? id })}
  allOption={{
    label: t('units-all'),
    description: t('units-all-hint'),
    selected: allUnits,
    onChange: setAllUnits,
  }}
/>
```

- O id gravado que saiu das opções continua como etiqueta tracejada, com o `unavailableLabel` (um texto só, ou uma função que recebe o id). Com o texto só, o id entra no nome acessível e no `title` da etiqueta, para distinguir uma da outra; com o nome que a função dá, só entra quando outro item escolhido tem o mesmo rótulo. Passe a função estável, com `useCallback`.
- Sem `optional`, a lista com uma opção só adota essa opção e trava. Com `optional`, vazio é uma escolha e nada é adotado.
- `allOption` põe "todas" no alto da lista, com a descrição embaixo e uma linha separando das opções. Ela anda fora de `value`, porque "todas" vale também para as opções que vierem depois. Ligar "todas" esvazia `value`; escolher uma opção com "todas" ligada desliga "todas" e fica só com a opção, chamando o `onChange` da lista antes do `allOption.onChange(false)`, para quem reage a "todas" desligada já encontrar a lista nova. Com `allOption`, a opção única não é adotada. A busca esconde "todas".
- A opção pode levar um selo depois do rótulo, na lista: `badge: { label, tone, icon }`, com o texto já traduzido. O tom `primary` destaca, `muted` apaga e `outline` (o padrão) fica neutro; o ícone é um ícone do `lucide-react` e não entra no nome acessível. O selo só informa, e a busca procura pelo rótulo. A etiqueta do escolhido no gatilho repete o selo depois do rótulo, no mesmo tamanho, e o nome acessível do ✕ leva o texto do selo entre parênteses ("Captação (Ativa) ✕"): é o que separa duas opções de mesmo nome. O recorte de público das campanhas usa o selo para o estado da pipeline ("Ativa" ou "Anterior").

```tsx
<MultiSelect
  options={[
    { id: 'p1', label: 'Vendas', badge: { label: t('active'), tone: 'primary' } },
    { id: 'p2', label: 'Vendas 2026', badge: { label: t('previous'), tone: 'muted' } },
  ]}
  value={pipelineIds}
  onChange={setPipelineIds}
/>
```

Testes: `src/shared/components/multi-select.test.tsx` e, para o selo, `src/shared/components/multi-select-badge.test.tsx`.

## SearchableSelect

Escolha de **um** item de uma lista longa, com busca sem acento sempre à vista. É
o par de uma escolha só do `MultiSelect`: o mesmo gatilho e a mesma lista.

```tsx
<SearchableSelect
  options={units.map((unit) => ({ id: unit.id, label: unit.name }))}
  value={unitId}
  onChange={setUnitId}
  noneLabel={t('unit-none')}
  searchPlaceholder={t('unit-search')}
  emptyLabel={t('unit-empty')}
/>
```

- `value` vazio é "nenhum". Com `noneLabel`, a entrada "nenhum" fica no topo da lista; a busca a esconde.
- Escolher fecha a lista, e reabrir começa com a busca zerada.
- O valor gravado que não está entre as opções (a unidade desativada) aparece pelo `fallbackLabel`, e nunca como vazio.
- Os textos chegam traduzidos, como no `UnitMultiSelect`.

Teste: `src/shared/components/searchable-select.test.tsx`.
