# SectionMenu

## Objetivo

Menu vertical de seções dentro de uma página, usado nas telas de Configurações (`/settings/general`), de Importação (`/settings/import`), de Auditoria (`/settings/audit`), de Configurações › Treinamento (`/settings/training`), de Unidades (`/management/units`), de uma unidade (`/management/unit/$unitId`), de Usuários (`/management/users`), de Cargos (`/management/roles`), de Playbooks (`/management/playbooks`), de Etiquetas (`/settings/tags`), de Respostas rápidas (`/settings/quick-replies`), de Formulários (`/automation/forms`), de Canais de origem (`/automation/source-channels`), da Central de IA (`/ai-center`), de Custos (`/costs`), do Treinamento (`/training`) e, no backoffice, na página de Empresas (`/backoffice/companies`, com a Lista e os Recursos globais), no detalhe da empresa (`/backoffice/companies/$companyId`), em Minha conta (`/backoffice/account`) e na Home (`/backoffice/home`). Fica à esquerda do conteúdo, com busca no topo e itens agrupados. Em tela estreita, vira um seletor agrupado acima do conteúdo.

O componente **não conhece** rotas, permissões nem traduções. A feature monta os grupos com os itens que o cargo vê, traduz os rótulos e decide o que fazer quando um item é escolhido (em geral, gravar no endereço).

---

## Responsabilidades

### O componente **faz**:

- Renderizar os grupos (título em caixa alta, sem ícone) e os itens (ícone)
- Destacar o item ativo (`aria-current="page"`), com o mesmo estilo do `Toggle`
- Mostrar a contagem do item (`count`) num selo ao lado do rótulo, e entre parênteses no seletor do celular; com `countTone: 'warning'`, o selo é âmbar
- Mostrar um ponto de aviso (`status`) depois do rótulo, âmbar ou vermelho, com o texto do aviso para o leitor de tela; nos passos de um assistente (o wizard de implantação do backoffice), o mesmo lugar mostra o visto verde do feito e o traço cinza do pulado
- Terminar em reticências o rótulo que não cabe, com o texto inteiro no `title`
- Ignorar o clique no item que já está aberto, para a tela não empilhar outra entrada no histórico
- Recortar o menu pela busca, sem distinguir acento nem caixa; se o termo bater no nome do grupo, o grupo inteiro aparece; o item bate pelo rótulo ou pelas palavras de `keywords`
- Sair sem a busca (`searchable={false}`), para um menu de poucos itens
- Apagar a busca de uma vez pelo botão X
- Trocar a lista por um seletor em tela estreita (`SectionMenuLayout`)
- Mostrar a trilha "Grupo / Item" acima do conteúdo (`SectionMenuLayout`), com uma ação à direita dela (`trailAction`), como o seletor de período da Home do backoffice
- Mostrar uma ação que não é seção num grupo com título no fim do menu (`menuAction`), como o "Auditoria" no grupo "Histórico"; no celular, um botão só com o ícone ao lado do seletor
- Manter o menu fixo ao rolar a página na área de trabalho; um menu mais alto que a tela rola por dentro, com a busca à vista

### O componente **não faz**:

- ❌ Ler ou gravar o endereço
- ❌ Filtrar itens por permissão
- ❌ Traduzir textos (chegam prontos em `labels`)
- ❌ Montar ou desmontar o conteúdo das seções (cada página decide se mantém as já visitadas)

---

## Estrutura

```text
shared/
└── components/
    └── section-menu/
        ├── components/
        │   ├── section-menu.tsx          # Lista ao lado, com busca
        │   ├── section-menu-select.tsx   # Seletor agrupado (celular)
        │   ├── section-menu-icon.tsx     # Ícone do item
        │   ├── section-menu-status-dot.tsx # Ponto de aviso do item, nas duas formas do menu
        │   └── section-menu-layout.tsx   # Menu + seletor + trilha + conteúdo
        ├── constants/
        │   └── section-menu.constants.ts # Cor do ponto de aviso por tom e as classes do título e do item
        ├── lib/
        │   └── section-menu.lib.ts       # Busca e item ativo
        ├── types/
        │   └── section-menu.types.ts
        ├── docs/
        │   └── section-menu.md
        └── index.ts
```

---

## Uso

Na maioria dos casos, basta o `SectionMenuLayout`, dentro do `PageLayout` e abaixo do `Header`:

```tsx
<PageLayout>
  <Header title={t('page.title')} />

  <SectionMenuLayout
    groups={groups}
    activeKey={activeKey}
    onSelect={(item) => onTabChange(item.key)}
    labels={{
      navigation: t('page.title'),
      search: t('menu.search'),
      clear: t('menu.clear'),
      empty: t('menu.empty'),
      select: t('menu.select'),
    }}
  >
    {content}
  </SectionMenuLayout>
</PageLayout>
```

## Propriedades

| Prop          | Tipo                               | Descrição                                                                                                                 |
| ------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `groups`      | `SectionMenuGroup<TItem>[]`        | Grupos do menu, já recortados por permissão                                                                               |
| `activeKey`   | `string`                           | Chave do item aberto                                                                                                      |
| `onSelect`    | `(item: TItem) => void`            | Chamado ao escolher outro item, com o item inteiro                                                                        |
| `labels`      | `SectionMenuLabels`                | Textos do menu, já traduzidos                                                                                             |
| `searchable`  | `boolean` (padrão `true`)          | Com `false`, o menu sai sem a busca                                                                                       |
| `trailAction` | `ReactNode` (só no layout)         | Fica na linha da trilha, à direita; no celular, sozinho acima do conteúdo; `null` reserva a altura da linha (veja abaixo) |
| `menuAction`  | `SectionMenuAction` (só no layout) | Ação no fim do menu, num grupo com título; ausente, o grupo não aparece (veja abaixo)                                     |
| `children`    | `ReactNode` (só no layout)         | Conteúdo do item aberto                                                                                                   |

### A altura da trilha com `trailAction`

A linha com ação tem a altura dela (36 px, a de um `Toggle`), e a trilha fica no meio. Sem ação, a trilha sozinha tem 20 px. Numa página em que só algumas seções têm ação (a Home do backoffice, com o seletor de período só na Visão geral), passe `trailAction={null}` nas outras: a linha guarda os 36 px na área de trabalho, e a trilha e o conteúdo não pulam ao trocar de seção. No celular, onde a trilha some, a linha sem ação some junto.

```tsx
trailAction={activeSection === 'overview' ? <Toggle … /> : null}
```

As páginas sem ação em nenhuma seção (Empresas, Minha conta) não passam a prop, e a trilha fica com os 20 px.

Os filtros que valem para a tela inteira também vão na `trailAction`: a unidade, o período, "Gerar análise" e "Ver histórico" na Central de IA; e o período da IA em Custos, só nessa seção (`null` nas outras).

### A ação do fim do menu (`menuAction`)

Uma ação que vale para a seção aberta, mas não é uma seção, fica num grupo próprio no fim do menu, com título em caixa alta como os outros. O grupo entra no fim da lista, depois das seções, e rola com ela. A busca recorta só as seções: o grupo da ação continua. O item tem a forma dos itens de seção, mas não recebe o destaque de item ativo e não chama `onSelect`. No celular, vira um botão só com o ícone, com a borda e a altura do seletor (36 px), na mesma linha dele.

| Campo             | Tipo                 | Descrição                                                                                       |
| ----------------- | -------------------- | ----------------------------------------------------------------------------------------------- |
| `groupLabel`      | `string`             | Título do grupo                                                                                 |
| `label`           | `string`             | Rótulo do item, e nome acessível do botão do celular                                            |
| `accessibleLabel` | `string` (opcional)  | Nome acessível e `title` dos dois botões, mais preciso que o rótulo ("Auditoria desta unidade") |
| `icon`            | `ElementType`        | Ícone do item e do botão do celular                                                             |
| `opensDialog`     | `boolean` (opcional) | A ação abre um modal: os dois botões ganham `aria-haspopup="dialog"`                            |
| `onClick`         | `() => void`         | O que a ação faz; quem a monta guarda o estado (um modal)                                       |

O componente não sabe o que a ação faz. O "Auditoria" das telas com menu de seções vem pronto do widget `audit-history` (`useAuditHistoryMenuAction`), que também decide quando o grupo some: sem "Ver auditoria", ou na seção sem área. Na página de um registro (uma unidade), o modal abre com o histórico só dele.

### Uma seção só

Quando o cargo vê uma seção só (a Central de IA de quem só tem a Lyra, o Treinamento de quem só tem as próprias trilhas), o menu aparece com um item, como na página de Cargos: a moldura da tela não muda de cargo para cargo.

### SectionMenuItem

| Prop        | Tipo                                                                                 | Descrição                                                                                                                                                                          |
| ----------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `key`       | `string`                                                                             | Identificador do item, comparado a `activeKey`                                                                                                                                     |
| `label`     | `string`                                                                             | Rótulo exibido                                                                                                                                                                     |
| `keywords`  | `string` (opcional)                                                                  | Outras palavras, separadas por espaço, pelas quais a busca acha o item; não aparecem na tela                                                                                       |
| `icon`      | `ElementType` (opcional)                                                             | Ícone do item                                                                                                                                                                      |
| `count`     | `number` (opcional)                                                                  | Contagem num selo ao lado do rótulo                                                                                                                                                |
| `countTone` | `'default' \| 'warning'` (opcional)                                                  | `warning` pinta o selo de âmbar, para contagem de itens que precisam de atenção                                                                                                    |
| `status`    | `{ tone: 'warning' \| 'critical' \| 'done' \| 'skipped'; label: string }` (opcional) | Sinal depois do rótulo: o ponto de aviso, ou nos passos de um assistente o visto verde (`done`) e o traço cinza (`skipped`); o `label` entra no nome do item para o leitor de tela |

A feature pode estender o item com o que precisar (as Configurações levam `tab` e `section`). O `onSelect` devolve o item com o tipo da feature.

### SectionMenuLabels

Sem a busca (`searchable={false}`), bastam `navigation` e `select`: o tipo deixa de pedir os textos dela.

| Prop         | Descrição                         |
| ------------ | --------------------------------- |
| `navigation` | `aria-label` do `nav`             |
| `search`     | Rótulo e placeholder da busca     |
| `clear`      | Rótulo do botão que apaga a busca |
| `empty`      | Aviso de busca sem resultado      |
| `select`     | Rótulo do seletor do celular      |
