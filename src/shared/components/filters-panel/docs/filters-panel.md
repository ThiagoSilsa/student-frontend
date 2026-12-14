# FiltersPanel

A barra de filtros das telas com muitos filtros: um botão "Filtros" que abre um
painel com todos eles, e uma linha de fichas com os que estão em uso.

## Quando usar

Na tela com **quatro filtros ou mais**. Com um a três, os seletores cabem na
barra e continuam à vista; o painel só esconderia o que já se lê de relance.

A busca não entra no painel: ela fica sempre na barra, ao lado do botão.

## Peças

| Peça                | O que faz                                                                     |
| ------------------- | ----------------------------------------------------------------------------- |
| `FiltersPanel`      | O botão "Filtros" com o número em uso, e o painel suspenso com os grupos      |
| `FiltersPanelGroup` | Um grupo de campos do painel, com título opcional ("Onde", "Quem e quando")   |
| `FilterField`       | Um campo do painel: rótulo em cima, controle embaixo na largura do grupo      |
| `FilterChips`       | A linha de fichas, terminada no "Limpar filtros"                              |
| `FilterChip`        | A ficha de um filtro em uso: moldura e X                                      |
| `FilterChipMenu`    | A troca de valor dentro da ficha: o botão "Rótulo: valor" e a lista de opções |
| `FilterChipButton`  | Só o botão "Rótulo: valor", para servir de gatilho a outra lista              |
| `FilterOptionList`  | A lista de opções com a escolhida marcada                                     |

## Uso

```tsx
<div className="flex flex-col gap-3">
  <div className="flex flex-wrap items-center gap-3">
    <LeadSearch {...searchProps} />

    <FiltersPanel
      activeCount={active.length}
      summary={t('filter.summary', { count: total })}
      onClear={clearFilters}
    >
      <FiltersPanelGroup title={t('filter.group-where')}>
        <FilterField label={t('filter.unit')}>
          <SelectFilter className="h-9 w-full" {...unitProps} />
        </FilterField>
      </FiltersPanelGroup>
    </FiltersPanel>
  </div>

  {active.length > 0 && (
    <FilterChips onClear={clearFilters}>
      <FilterChip label={t('filter.unit')} onRemove={() => setUnit(undefined)}>
        <FilterChipMenu
          label={t('filter.unit')}
          valueLabel={unitName}
          options={units}
          selectedId={unitId}
          onSelect={setUnit}
        />
      </FilterChip>
      <FilterChip label={t('filter.no-contact')} onRemove={() => setNoContact(false)} />
    </FilterChips>
  )}
</div>
```

## Regras

- **Contagem e fichas saem da mesma lista.** A tela monta uma lista dos filtros
  em uso e usa o tamanho dela no `activeCount` e os itens dela nas fichas. Duas
  contas separadas acabam discordando, e o botão diz "3" com duas fichas embaixo.
- **A linha de fichas só aparece com filtro em uso.** Quem decide é a tela, pelo
  `activeCount`.
- **Os filtros aplicam na hora.** O painel não tem botão "Aplicar": ele é
  suspenso, sem escurecer a tela, justamente para quem filtra ver o resultado
  mudar.
- **O valor mais longo cabe inteiro no campo.** Com duas colunas, cada campo
  tem uns 200px para o texto na largura padrão (38rem). Se o "todos" mais longo
  não cabe, a tela passa `wide` (42rem), como Contatos.
- **Grupo na largura toda.** Com duas colunas, um grupo pode ocupar as duas
  (`<FiltersPanelGroup className="sm:col-span-2">`) e repartir os campos numa
  grade própria com as mesmas colunas (`grid gap-x-5 gap-y-3 sm:grid-cols-2`,
  o `gap-x` igual ao `gap` do painel), para os campos alinharem com os de cima.
  É o "Por onde chegou" de Contatos. Num painel de uma coluna, o grupo não leva
  o `col-span`, que criaria uma coluna a mais.
- **Controles do painel ocupam a largura do campo.** `SelectFilter` com
  `className="h-9 w-full"`, e `PeriodFilter` e `LeadsAgentFilter` com
  `fullWidth`.
- **A ficha do atendente abre a lista do próprio filtro**, com a busca e as
  seções, pelo `renderTrigger` do `LeadsAgentFilter`:

  ```tsx
  <FilterChip label={t('filter.agent')} onRemove={() => onAgentChange({})}>
    <LeadsAgentFilter
      {...agentProps}
      renderTrigger={({ label }) => <FilterChipButton label={t('filter.agent')} value={label} />}
    />
  </FilterChip>
  ```

- **A ficha do período** usa a `FilterChipMenu` com os atalhos, `keepOpenOn={['custom']}`
  e o `PeriodRangeCalendar` no `footer` quando a escolha é personalizada.
- **Período com padrão não conta no padrão, mas fica à vista.** Na tela que abre
  num período (a Auditoria em 3 meses, os Disparos em 6), o período só entra no
  número do botão quando sai do padrão, e o X e o "Limpar filtros" o devolvem ao
  padrão. A ficha dele aparece sempre: no padrão ela fica em repouso, sem
  `onRemove` (sem X e em tom neutro), e a linha passa `showClear={false}` quando
  ela é a única. Sem isso, a janela consultada ficaria escondida no painel
  fechado, e a lista vazia não diria que só os últimos meses foram consultados.
- **Personalizado sem as duas datas** não recorta por data; a ficha diz o texto
  de "escolher intervalo", e não só "Personalizado".
- **A ficha de multi-escolha** diz quantas foram escolhidas ("Unidades: 2"), ou o
  nome quando é uma só, e o clique nela abre o próprio painel, pelo `open` e
  `onOpenChange` do `FiltersPanel`. A lista de lá já tem busca, etiquetas e o
  valor indisponível; uma segunda lista na ficha repetiria tudo isso e
  divergiria dela.

  ```tsx
  <FilterChip label={t('filters.units')} onRemove={() => setUnitIds([])}>
    <FilterChipButton
      label={t('filters.units')}
      value={unitsValue}
      onClick={() => setPanelOpen(true)}
    />
  </FilterChip>
  ```

Teste: `components/filters-panel.test.tsx`. Primeira tela: Pipelines
(`features/pipelines-page/components/pipelines-filter-bar.tsx`). Usam também:
Contatos (`features/contacts/components/leads-filter-bar.tsx`), Auditoria
(`features/audit/components/audit-filter-bar.tsx`, com fichas de multi-escolha e
período padrão) e as abas Disparos e Campanhas do WhatsApp
(`features/chat-whatsapp/components/dispatches/dispatch-filter-bar.tsx` e
`campaigns/whatsapp-campaign-filter-bar.tsx`).
