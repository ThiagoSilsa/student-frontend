# PeriodFilter

## Objetivo

Controle de período para as barras de filtro: o seletor com os atalhos e, na
opção personalizada, o calendário de intervalo.

O componente cuida do **controle** — desenhar as opções, guardar o intervalo do
calendário em curso e avisar a mudança. Onde o recorte mora (a URL) e para onde
ele vai (a query da tela) é de quem usa.

---

## Estrutura

```text
period-filter/
├── components/period-filter.tsx   # O controle (seletor + calendário)
├── components/period-filter.test.tsx # Os atalhos: por cima do seletor ou abaixo dele (popper)
├── components/period-filter-chip.tsx # A ficha do período em uso, com atalhos e calendário
├── hooks/use-period-search.ts     # A escolha no endereço, o gesto do calendário e o recorte
├── lib/period-filter.lib.ts       # A escolha → o recorte em datas civis
├── types/period-filter.types.ts   # Opções, intervalo e recorte
├── i18n/                          # Namespace `periodFilter`
└── index.ts                       # Barrel do diretório (o barril global reexporta)
```

---

## Propriedades

| Prop                   | Tipo                                          | Descrição                                                                          |
| ---------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------- |
| `options`              | `readonly PeriodOption[]`                     | As opções oferecidas, na ordem em que aparecem                                     |
| `value`                | `PeriodOption`                                | A escolha em vigor                                                                 |
| `onChange`             | `(option: PeriodOption) => void`              | Chamado quando a escolha muda                                                      |
| `customPeriod`         | `CustomPeriod \| null`                        | O intervalo do calendário, quando a escolha é `custom`                             |
| `onCustomPeriodChange` | `(period: CustomPeriod \| undefined) => void` | Chamado a cada clique no calendário                                                |
| `bounds`               | `{ from?: Date; to?: Date }` (opcional)       | Os dias que o calendário oferece: sem `to`, o teto é hoje; sem `from`, não há piso |
| `fullWidth`            | `boolean` (opcional)                          | Seletor e botão do intervalo na largura de quem os recebe                          |
| `selectPosition`       | `'item-aligned' \| 'popper'` (opcional)       | `popper` abre os atalhos abaixo do seletor; o padrão abre por cima dele            |

---

## Uso

```tsx
const period: PeriodOption = search.period ?? 'all'

<PeriodFilter
  options={PERIOD_PRESETS}
  value={period}
  onChange={handlePeriodChange}
  customPeriod={customPeriod}
  onCustomPeriodChange={handleCustomPeriodChange}
/>
```

`PERIOD_PRESETS` é a lista padrão (Tudo, 3, 6 e 12 meses, Personalizado).
Os atalhos em dias (`today`, `7d`, `15d`, `30d`: hoje e os dias antes,
corridos) também ficam fora dela: a tela que pergunta por dias monta a própria
lista, como a aba por disciplina e assunto do Desempenho (Hoje, 7, 15 e 30 dias
e Personalizado; regras de Desempenho, §4.6), que guarda o período no próprio
endereço (`period`, `from`, `to`) e deixa o servidor resolver os dias no fuso
de Brasília.
"Este mês" (`month`) existe no controle, mas fica fora dela: só a tela em que o
mês corrente tem sentido próprio o oferece, montando a lista com
`PERIOD_OPTIONS`. Hoje é Custos › IA, cujo limite é mensal.

O valor do seletor fica à esquerda, ao lado do ícone, na barra e no painel.

### Regras que a tela precisa aplicar

- **A escolha mora no endereço; o intervalo não.** A URL guarda `period` ("3m"),
  nunca as datas resolvidas — o mesmo link tem de continuar querendo dizer três
  meses na semana que vem.
- **"Tudo" não manda data.** `resolvePeriodRange('all')` devolve `null`: quem
  não limita a janela não manda data nenhuma.
- **Atalho é mês fechado**, do primeiro dia do mês mais antigo dos N meses
  cobertos até **hoje** — **o mês corrente conta como um dos N**: "3 meses" em
  agosto começa em 1º de junho (jun, jul, ago), e não em maio. Mesma regra da
  Home, dos KPIs e de Custos.
- **O atalho não tem fim.** `resolvePeriodRange('3m')` devolve só `{ from }`: o
  `createdTo` ausente quer dizer "sem limite superior". Fechar o intervalo com o
  "hoje" do **navegador** mandaria à API um dia que não é o da **empresa** — quem
  está em Manaus às 23h30 mandaria "até ontem" para São Paulo, e o recorte
  perderia os leads de hoje; e um fim resolvido envelhece numa aba aberta que
  atravessa a meia-noite. O **personalizado** continua com as duas datas: ali o
  intervalo é a escolha da pessoa.
- **Personalizado pela metade cai no padrão da tela.** `fallbackMonths` decide o
  que fazer no intervalo começado e não terminado — o estado do primeiro clique
  no calendário, que devolve o mesmo dia dos dois lados do par; sem ele, o
  recorte fica sem data — é o caso do quadro, que abre em "Tudo". Quem quiser um
  primeiro clique que **não** feche período guarda o início pendente e só grava
  o par completo no endereço.
- **As datas viajam como data civil** (`AAAA-MM-DD`), montadas pelas partes
  locais: `toCivilDate` e `fromCivilDate` vivem em `#/shared/lib/civil-date.lib`.

### Piso e teto do calendário

`bounds` limita os **dias** que o calendário oferece, e não o tamanho da
janela. Serve a quem tem começo e fim próprios: o token da API externa
(backoffice › API externa › Tokens) só tem uso da criação à revogação, e passa
a criação como `from` e a revogação, quando há, como `to`. O `to` depois de hoje
não vale: o teto continua sendo hoje.

### Sem teto de janela

O componente **não** limita a janela, e isso é decisão registrada: o teto que
existia (`maxRangeDays`/`earliestDate`, e o aviso `customHint`) **não tinha
chamador** — o quadro abre sem recorte, e quem limita o que se pode escolher é a
tela —, e saiu na revisão de 2026-09-28 (ticket 06). Home, Custos e KPIs ainda
têm o **seu próprio** controle, com o teto como constante interna; quando
migrarem para cá, o teto volta **com** consumidor e **com** o teste que prova o
calendário impedindo a escolha fora dele.

### A escolha no endereço (`usePeriodSearch`)

As telas que guardam o período na URL (`period`, e `createdFrom`/`createdTo` no
personalizado) usam o mesmo hook, que devolve a escolha, o intervalo do
calendário, o recorte resolvido (`range`) e os handlers:

```tsx
const {
  period,
  customPeriod,
  range,
  handlePeriodChange,
  handleCustomPeriodChange,
  resetPendingRange,
} = usePeriodSearch({ search, updateSearch })
```

O primeiro clique do calendário não vai para o endereço: o hook guarda o início
pendente até o par fechar. `resetPendingRange` esquece esse início quando a
tela limpa os filtros. Usam: o quadro de pipelines e Contatos.

### Dentro de um modal

O padrão do seletor (`item-aligned`) abre a lista por cima do campo, com a
opção escolhida na altura dele. Dentro de um modal, em que os outros campos
abrem abaixo, passe `selectPosition="popper"`. Usa: o modal de Auditoria
(`widgets/audit-history`).

**As telas seguem no padrão, e é decisão registrada.** O painel de filtros
(`FiltersPanel`, em Contatos e no quadro de pipelines) tem a mesma diferença: o
Período abre por cima do campo, e os campos ao redor abrem abaixo. A issue do
modal de Auditoria (2026-12-01) mudou só o modal e deixou as outras telas como
estão, até o time decidir mudar todas. Se decidir, basta passar
`selectPosition="popper"` em cada `<PeriodFilter` (ou trocar o padrão aqui) e
atualizar esta seção.

### No painel de filtros

Dentro do `FiltersPanel`, o controle vai com `fullWidth`: o seletor e o botão do
intervalo ocupam a largura do campo, um embaixo do outro. A ficha do período
abre os mesmos atalhos numa `FilterChipMenu`, e o calendário dela é o
`PeriodRangeCalendar`, o mesmo que o botão do intervalo abre, com os mesmos
limites. Nas telas que abrem em "Tudo", a ficha pronta é a `PeriodFilterChip`:
os atalhos sem "Tudo" (que é o X), e o intervalo escrito com as duas datas. Ver `filters-panel/docs/filters-panel.md`.
